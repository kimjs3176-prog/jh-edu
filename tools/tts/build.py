"""tools/tts/lines.json의 말을 신경망 음성(edge-tts)으로 녹음해 audio/*.mp3와 audio/index.json을 만들어요.

사용: pip install edge-tts && python3 tools/tts/build.py
- 이미 있는 녹음은 건너뛰어요(말이 바뀌면 파일 이름도 바뀌어서 새로 녹음돼요).
- lines.json에 없는 옛 녹음은 지워요.
- 목소리: 한국어 SunHi(따뜻한 여자 목소리), 영어 Jenny(또렷한 미국 영어). 아이용으로 조금 천천히.
- 맨 앞 감탄사(fx: true)는 따로 녹음: 빠르기 그대로, 목소리를 높여 신나게. 앞뒤 빈소리는 ffmpeg로 잘라요.
- 프록시 환경이면 SSL_CERT_FILE(또는 REQUESTS_CA_BUNDLE)에 인증서 묶음 경로를 주세요.
"""
import asyncio
import json
import os
import ssl
import sys
from pathlib import Path

import shutil
import subprocess

import edge_tts
import edge_tts.communicate as communicate

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'audio'
LINES = Path(__file__).with_name('lines.json')
VOICE = {'ko': 'ko-KR-SunHiNeural', 'en': 'en-US-JennyNeural'}

ca = os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE')
if ca:
    communicate.SSL_CTX = ssl.create_default_context(cafile=ca)


def rate(lang, text):
    words = len(text.split())
    if lang == 'en':
        return '-22%' if words <= 2 else '-12%'
    return '-12%' if len(text) <= 6 else '-5%'


def voice_opts(item):
    # 감탄사(짜잔!, 우와!, 냠냠!, Yum!)는 느리게 하지 않고, 목소리를 높여 신나게
    if item.get('fx'):
        return {'rate': '+0%', 'pitch': '+28Hz' if item['lang'] == 'ko' else '+22Hz', 'volume': '+10%'}
    return {'rate': rate(item['lang'], item['text'])}


# 녹음 앞뒤의 조용한 부분(뒤쪽 약 1초)을 잘라요. 감탄사 다음 말이 숨 한 번 쉬고 바로 이어지게.
TRIM = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,'
        'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse')


def trim(path):
    if not shutil.which('ffmpeg'):
        return
    out = path.with_suffix('.trim.mp3')
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-af', TRIM, '-ac', '1', '-ar', '24000', '-b:a', '48k', str(out)])
    if r.returncode == 0 and out.exists() and out.stat().st_size > 0:
        out.replace(path)


async def one(sem, item, stats):
    path = OUT / f"{item['id']}.mp3"
    if path.exists() and path.stat().st_size > 0:
        return
    async with sem:
        for attempt in range(4):
            try:
                tmp = path.with_suffix('.part')
                await edge_tts.Communicate(item['text'], VOICE[item['lang']], **voice_opts(item)).save(str(tmp))
                if tmp.stat().st_size == 0:
                    raise RuntimeError('empty')
                if item.get('fx'):
                    trim(tmp)
                tmp.rename(path)
                stats['new'] += 1
                if stats['new'] % 100 == 0:
                    print('  녹음', stats['new'], flush=True)
                return
            except Exception as e:  # 네트워크가 잠깐 끊기면 다시 해요
                await asyncio.sleep(1.5 * (attempt + 1))
                last = e
        stats['fail'].append((item['text'], str(last)))


async def main():
    lines = json.loads(LINES.read_text())
    OUT.mkdir(exist_ok=True)
    sem = asyncio.Semaphore(int(os.environ.get('TTS_JOBS', '8')))
    stats = {'new': 0, 'fail': []}
    await asyncio.gather(*(one(sem, it, stats) for it in lines))
    keep = {it['id'] for it in lines}
    removed = 0
    for f in OUT.glob('*.mp3'):
        if f.stem not in keep:
            f.unlink()
            removed += 1
    for f in OUT.glob('*.part'):
        f.unlink()
    have = sorted(f.stem for f in OUT.glob('*.mp3'))
    (OUT / 'index.json').write_text(json.dumps(have, separators=(',', ':')))
    size = sum(f.stat().st_size for f in OUT.glob('*.mp3'))
    print(f"녹음 {len(have)}개 (새로 {stats['new']}, 지움 {removed}, 실패 {len(stats['fail'])}), {size / 1e6:.1f}MB")
    for t, e in stats['fail'][:10]:
        print('  실패:', t, e)
    return 1 if stats['fail'] else 0


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
