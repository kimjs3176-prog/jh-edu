"""배경 그림 만들기: python3 tools/scenes.py → css/scenes/*.svg

모든 장면은 같은 규칙으로 그려요.
- 1600×600, 아래쪽이 땅. 화면 아래에 깔리고(배경 높이 약 40vh) 카드·버튼은 그 위에 얹혀요.
- 파스텔 종이 색, 외곽선 없음, 멀수록 연하게(대기 원근).
- 가운데 위쪽은 비워 둬요(제목·카드가 놓이는 자리).
"""
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'css' / 'scenes'
W, H = 1600, 600


def svg(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice">\n'
            + body + '\n</svg>\n')


def cloud(x, y, s=1.0, o=0.8):
    return (f'<path transform="translate({x} {y}) scale({s})" d="M0 0 a30 30 0 0 1 56 -12 a22 22 0 0 1 38 18 h-104 a18 18 0 0 1 10 -6z" '
            f'fill="#FFFFFF" opacity="{o}"/>')


def birds(pts, c='#C9BFE6'):
    return ''.join(f'<path d="M{x} {y} q10 -8 20 0 q10 -8 20 0" fill="none" stroke="{c}" stroke-width="3" stroke-linecap="round"/>' for x, y in pts)


def sky_bits(seed=1, clouds=((240, 110, 1.2), (1220, 70, 1.3), (1440, 150, 0.8)), bird=((340, 60), (1360, 110))):
    return ''.join(cloud(x, y, s) for x, y, s in clouds) + birds(bird)


def wave(y, amp, fill, seed, n=6):
    """부드러운 언덕 띠 (y는 평균 높이)."""
    rnd = random.Random(seed)
    xs = [i * W / n for i in range(n + 1)]
    ys = [y + rnd.uniform(-amp, amp) for _ in xs]
    d = f'M0 {ys[0]:.0f}'
    for i in range(1, len(xs)):
        cx = (xs[i - 1] + xs[i]) / 2
        d += f' C{cx:.0f} {ys[i - 1]:.0f} {cx:.0f} {ys[i]:.0f} {xs[i]:.0f} {ys[i]:.0f}'
    return f'<path d="{d} V{H} H0Z" fill="{fill}"/>'


def grass(x, y, c='#A9D4B0', s=1.0):
    return (f'<path transform="translate({x} {y}) scale({s})" d="M0 0 C-4 -16 -12 -26 -20 -30 C-8 -24 -2 -14 2 -4 C2 -18 4 -32 10 -40 C8 -26 8 -12 8 0 Z '
            f'M8 0 C12 -12 20 -22 30 -26 C22 -18 16 -8 14 0 Z" fill="{c}"/>')


def palm(x, y, h=110, c='#A9D4B0', trunk='#D3B89C'):
    top = y - h
    leaves = ''.join(
        f'<path d="M{x} {top} q{dx * 0.5} {-20 - abs(dx) * 0.1} {dx} {dy}" fill="none" stroke="{c}" stroke-width="9" stroke-linecap="round"/>'
        for dx, dy in ((-52, 14), (-34, 26), (52, 14), (34, 26), (-8, -30), (14, -26)))
    return (f'<path d="M{x - 5} {y} C{x - 2} {y - h * 0.5} {x + 8} {y - h * 0.8} {x} {top}" fill="none" stroke="{trunk}" stroke-width="9" stroke-linecap="round"/>'
            + leaves)


def fern(x, y, s=1.0, c='#9FCFA9'):
    leaves = ''.join(
        f'<path d="M0 0 C{-10 + i * 0} {-30 - i * 6} {-40 + i * 4} {-60 - i * 4} {-70 + i * 6} {-70 - i * 6}" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round" transform="rotate({a})"/>'
        for i, a in enumerate((-10, 30, 70, 100)))
    return f'<g transform="translate({x} {y}) scale({s})">{leaves}<path d="M0 0 C6 -30 26 -56 56 -66" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/></g>'


def pine(x, y, h=150, c='#CFE5D4', t='#C9B39C'):
    w = h * 0.36
    return (f'<rect x="{x - 5}" y="{y - h * 0.18:.0f}" width="10" height="{h * 0.2:.0f}" fill="{t}"/>'
            f'<path d="M{x} {y - h} C{x + w * 0.4} {y - h * 0.6} {x + w} {y - h * 0.3} {x + w} {y - h * 0.18} '
            f'C{x + w * 0.4} {y - h * 0.1} {x - w * 0.4} {y - h * 0.1} {x - w} {y - h * 0.18} C{x - w} {y - h * 0.3} {x - w * 0.4} {y - h * 0.6} {x} {y - h}Z" fill="{c}"/>')


def eggs(x, y, n=3):
    nest = f'<ellipse cx="{x}" cy="{y}" rx="{18 + n * 8}" ry="9" fill="#E4CBA8"/>'
    e = ''.join(f'<ellipse cx="{x - (n - 1) * 9 + i * 18}" cy="{y - 10}" rx="9" ry="12" fill="{c}"/>'
                for i, c in zip(range(n), ('#FFF6E3', '#F7E4F0', '#E4F1FA', '#FFF6E3')))
    return nest + e


def rock(x, y, w, h, c='#E3D6CB'):
    return f'<path d="M{x} {y} C{x + w * 0.05} {y - h} {x + w * 0.4} {y - h * 1.05} {x + w * 0.6} {y - h * 0.9} C{x + w * 0.85} {y - h * 0.8} {x + w} {y - h * 0.4} {x + w} {y}Z" fill="{c}"/>'


def cone(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-12 0 L-4 -34 L4 -34 L12 0Z" fill="#F5A97F"/>'
            f'<path d="M-8.5 -14 L8.5 -14 L7 -21 L-7 -21Z" fill="#FFF6EC"/><rect x="-16" y="-3" width="32" height="5" rx="2" fill="#E8906A"/></g>')


def barrier(x, y, w=140):
    stripes = ''.join(f'<path d="M{x + 6 + i * 22} {y - 34} l12 0 l-10 22 l-12 0z" fill="#F5A97F"/>' for i in range(int((w - 12) / 22)))
    return (f'<rect x="{x}" y="{y - 36}" width="{w}" height="26" rx="4" fill="#FFF6EC"/>{stripes}'
            f'<rect x="{x + 14}" y="{y - 10}" width="6" height="12" fill="#D8C3B0"/><rect x="{x + w - 20}" y="{y - 10}" width="6" height="12" fill="#D8C3B0"/>')


def building(x, y, w, h, c, win='#FFF6EC', rows=None, cols=None, roof=None):
    rows = rows or max(2, int(h / 46))
    cols = cols or max(2, int(w / 38))
    gw, gh = w / cols, (h - 20) / rows
    wins = ''.join(f'<rect x="{x + gw * j + gw * 0.25:.0f}" y="{y - h + 14 + gh * i:.0f}" width="{gw * 0.5:.0f}" height="{gh * 0.55:.0f}" rx="3" fill="{win}" opacity=".85"/>'
                   for i in range(rows) for j in range(cols))
    r = f'<rect x="{x - 6}" y="{y - h - 10}" width="{w + 12}" height="12" rx="4" fill="{roof}"/>' if roof else ''
    return f'<rect x="{x}" y="{y - h}" width="{w}" height="{h}" rx="6" fill="{c}"/>{r}{wins}'


def scaffold(x, y, w, h, c='#D9C6E8', floors=4):
    cols = max(2, int(w / 60))
    s = ''.join(f'<rect x="{x + i * w / cols:.0f}" y="{y - h}" width="8" height="{h}" fill="{c}"/>' for i in range(cols + 1))
    s += ''.join(f'<rect x="{x}" y="{y - h + i * h / floors:.0f}" width="{w + 8}" height="8" fill="{c}"/>' for i in range(floors + 1))
    return s


def tower_crane(x, y, h=300, jib=260, c='#F2C27C'):
    lat = ''.join(f'<path d="M{x - 10} {y - 20 - i * 30} l20 -30 M{x + 10} {y - 20 - i * 30} l-20 -30" stroke="#E2A957" stroke-width="3"/>' for i in range(int(h / 30) - 1))
    return (f'<rect x="{x - 12}" y="{y - h}" width="24" height="{h}" fill="{c}"/>{lat}'
            f'<rect x="{x - jib * 0.3:.0f}" y="{y - h - 14}" width="{jib}" height="16" fill="{c}"/>'
            f'<path d="M{x} {y - h - 50} L{x - jib * 0.3:.0f} {y - h - 12} M{x} {y - h - 50} L{x + jib * 0.7:.0f} {y - h - 12}" stroke="#E2A957" stroke-width="3"/>'
            f'<path d="M{x - 10} {y - h - 14} L{x} {y - h - 54} L{x + 10} {y - h - 14}Z" fill="{c}"/>'
            f'<rect x="{x - jib * 0.3:.0f}" y="{y - h + 2}" width="34" height="30" fill="#E2A957"/>'
            f'<path d="M{x + jib * 0.55:.0f} {y - h + 2} V{y - h + 110}" stroke="#C9B39C" stroke-width="3"/>'
            f'<rect x="{x + jib * 0.55 - 30:.0f}" y="{y - h + 110}" width="60" height="12" rx="3" fill="#BFD9EC"/>')


def road(y, h=70, c='#D9D2CC', line='#FFF6EC'):
    dashes = ''.join(f'<rect x="{40 + i * 120}" y="{y + h / 2 - 4:.0f}" width="60" height="8" rx="4" fill="{line}"/>' for i in range(14))
    return f'<rect x="0" y="{y}" width="{W}" height="{h}" fill="{c}"/>{dashes}'


def water(y, c='#CFE6F2', ripple='#FFFFFF'):
    r = ''.join(f'<path d="M{x} {y + 30 + (i % 3) * 22} q14 -8 28 0 q14 8 28 0" fill="none" stroke="{ripple}" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
                for i, x in enumerate(range(60, W, 170)))
    return f'<rect x="0" y="{y}" width="{W}" height="{H - y}" fill="{c}"/>{r}'


def flowers(pts):
    return ''.join(f'<g transform="translate({x} {y})"><circle r="6" fill="{c}"/><circle r="2.6" fill="#FFF1C9"/></g>'
                   for (x, y), c in zip(pts, ['#F7B8C8', '#F9D27A', '#C9BFE6', '#F7B8C8', '#BFE0F0'] * 9))


# ---------------------------------------------------------------- 공룡 테마
def dino_jungle():  # 도감: 고사리와 큰 나무가 우거진 숲
    b = sky_bits(1)
    b += wave(250, 30, '#E3EEE2', 11)
    b += ''.join(pine(x, 300, h, '#D2E7D6') for x, h in ((70, 190), (150, 150), (1360, 200), (1450, 160), (1540, 190)))
    b += wave(330, 22, '#D5EAD9', 12)
    b += ''.join(palm(x, 360, h) for x, h in ((260, 150), (1240, 170)))
    b += wave(410, 18, '#C5E3CB', 13)
    b += ''.join(fern(x, 440, s) for x, s in ((60, 1.2), (190, 0.9), (1300, 1.1), (1470, 1.3), (1580, 0.9)))
    b += wave(470, 12, '#B9DEC0', 14)
    b += ''.join(grass(x, 520) for x in range(30, W, 140))
    b += flowers([(120, 545), (420, 560), (760, 548), (980, 566), (1210, 552), (1500, 560)])
    return b


def dino_nest():  # 아기·키우기·숫자: 알 둥지가 있는 꽃 들판
    b = sky_bits(2, clouds=((200, 90, 1.1), (1300, 80, 1.2), (760, 140, 0.8)))
    b += f'<circle cx="1420" cy="150" r="54" fill="#FCE3B6" opacity=".9"/>'
    b += wave(300, 26, '#EEE6F2', 21)
    b += wave(360, 20, '#DCEEDC', 22)
    b += ''.join(pine(x, 380, h, '#CCE4D2') for x, h in ((120, 120), (1500, 140)))
    b += wave(430, 14, '#CBE7CF', 23)
    b += eggs(300, 500, 3) + eggs(1250, 512, 4) + eggs(820, 560, 2)
    b += ''.join(grass(x, 530, '#A9D4B0', 0.9) for x in range(60, W, 170))
    b += flowers([(90, 480), (180, 560), (520, 530), (640, 575), (1000, 520), (1120, 575), (1400, 540), (1540, 500)])
    return b


def dino_canyon():  # 퀴즈: 화석이 묻힌 붉은 바위 협곡
    b = sky_bits(3)
    b += '<path d="M0 300 L120 240 L220 260 L240 200 L380 200 L400 260 L520 270 V600 H0Z" fill="#F1D9CF"/>'
    b += '<path d="M1080 270 L1180 250 L1200 190 L1340 190 L1360 240 L1500 230 L1600 260 V600 H1080Z" fill="#F1D9CF"/>'
    b += wave(360, 18, '#F4E2D4', 31)
    b += '<path d="M60 380 L80 330 L200 320 L220 380Z M1340 390 L1360 320 L1480 330 L1500 390Z" fill="#EBC9BB"/>'
    b += wave(430, 12, '#F3E6D6', 32)
    # 화석 뼈
    b += ('<g fill="#FFF8EC" opacity=".95"><rect x="560" y="520" width="90" height="12" rx="6"/><circle cx="560" cy="520" r="9"/><circle cx="560" cy="532" r="9"/>'
          '<circle cx="650" cy="520" r="9"/><circle cx="650" cy="532" r="9"/></g>')
    b += '<g fill="none" stroke="#FFF8EC" stroke-width="7" stroke-linecap="round" opacity=".95"><path d="M1060 540 C1080 500 1130 500 1150 540"/><path d="M1080 520 V548 M1100 510 V548 M1120 512 V548 M1138 522 V548"/></g>'
    b += ''.join(rock(x, 560, w, h, '#EAD3C3') for x, w, h in ((140, 120, 40), (900, 80, 30), (1400, 140, 50)))
    b += ''.join(palm(x, 450, h, '#B9D9B9') for x, h in ((330, 120), (1250, 140)))
    return b


def dino_river():  # 따라 쓰기: 폭포가 떨어지는 강가
    b = sky_bits(4)
    b += '<path d="M1120 600 L1120 230 C1160 200 1260 190 1320 210 C1400 190 1520 200 1600 230 V600Z" fill="#E6DDEE"/>'
    b += '<path d="M1230 214 C1250 210 1280 210 1300 214 V420 H1230Z" fill="#D7ECF6"/>'
    b += ''.join(f'<path d="M{1240 + i * 18} 230 V{400 - i * 12}" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".7"/>' for i in range(4))
    b += wave(330, 20, '#DCEEDC', 41)
    b += water(430, '#D3EAF4')
    b += '<path d="M0 470 C200 440 360 520 600 500 C760 490 880 540 1000 600 H0Z" fill="#C9E6CF"/>'
    b += '<path d="M1600 480 C1460 470 1380 520 1300 600 H1600Z" fill="#C9E6CF"/>'
    b += ''.join(palm(x, 500, h) for x, h in ((150, 140), (1480, 150)))
    b += ''.join(grass(x, 560) for x in (60, 260, 420, 1380, 1560))
    b += ''.join(rock(x, 520, w, h, '#E1E7EE') for x, w, h in ((700, 70, 22), (1180, 90, 28)))
    return b


def dino_dusk():  # 스티커: 별이 뜨기 시작하는 저녁 언덕
    b = ''.join(f'<path transform="translate({x} {y}) scale({s})" d="M0 -10 L3 -3 L10 -2 L5 3 L6 10 L0 6 L-6 10 L-5 3 L-10 -2 L-3 -3Z" fill="#FCE3B6"/>'
                for x, y, s in ((160, 80, 1.2), (420, 50, 0.8), (1180, 60, 1), (1360, 140, 0.7), (1500, 70, 1.3), (300, 170, 0.7)))
    b += '<path d="M1460 120 a46 46 0 1 0 30 80 a36 36 0 1 1 -30 -80z" fill="#FFF1C9"/>'
    b += wave(330, 30, '#E8E0F2', 51)
    b += ''.join(pine(x, 380, h, '#D8D4EA') for x, h in ((90, 150), (190, 120), (1380, 140)))
    b += wave(420, 18, '#D7EBDB', 52)
    b += ''.join(grass(x, 520) for x in range(40, W, 150))
    b += flowers([(220, 540), (600, 560), (980, 548), (1320, 566)])
    return b


# ---------------------------------------------------------------- 중장비 테마
def truck_city():  # 한글: 도시 도로 공사
    b = sky_bits(5)
    b += ''.join(building(x, 410, w, h, c) for x, w, h, c in (
        (20, 120, 220, '#E6DDEE'), (160, 90, 280, '#DCE6F2'), (270, 130, 180, '#F1DDD6'),
        (1180, 110, 260, '#DCE6F2'), (1310, 140, 200, '#E6DDEE'), (1470, 110, 300, '#F1DDD6')))
    b += '<rect x="0" y="404" width="1600" height="16" fill="#E9E1D8"/>'
    b += road(420, 90)
    b += '<rect x="0" y="510" width="1600" height="90" fill="#EFE3D3"/>'
    b += cone(520, 470) + cone(600, 470, 0.9) + cone(1020, 470) + barrier(660, 500, 150) + barrier(1080, 500, 120)
    b += '<path d="M300 600 C320 540 420 530 470 600Z" fill="#E6CFAF"/><path d="M1240 600 C1260 550 1340 545 1380 600Z" fill="#E6CFAF"/>'
    return b


def truck_quarry():  # ABC: 바위를 캐는 채석장
    b = sky_bits(6)
    b += '<path d="M0 360 L0 210 L120 190 L160 240 L300 230 L340 280 L480 280 L520 330 L640 340 V600 H0Z" fill="#EAD9CC"/>'
    b += '<path d="M1600 360 V180 L1480 170 L1440 220 L1300 220 L1270 270 L1140 280 L1100 330 L980 340 V600Z" fill="#EAD9CC"/>'
    b += ''.join(f'<path d="M{x1} {y} H{x2}" stroke="#DCC7B7" stroke-width="6" stroke-linecap="round"/>' for x1, x2, y in (
        (20, 140, 250), (190, 320, 290), (360, 500, 320), (1120, 1270, 300), (1300, 1440, 260), (1470, 1590, 220)))
    b += wave(420, 14, '#F0E2D2', 61)
    b += ''.join(rock(x, y, w, h, c) for x, y, w, h, c in (
        (60, 470, 160, 70, '#E3D3C6'), (240, 480, 90, 40, '#D9C6B8'), (1320, 470, 180, 80, '#E3D3C6'), (1240, 490, 70, 34, '#D9C6B8')))
    b += '<path d="M700 600 C730 520 860 500 920 600Z" fill="#E6CFAF"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#D9C6B8"/>' for x, y in ((760, 560), (800, 540), (840, 570), (880, 560)))
    b += cone(480, 560) + cone(1120, 560, 0.9)
    return b


def truck_harbor():  # 숫자: 컨테이너가 쌓인 항구
    b = sky_bits(7)
    b += water(400, '#D3EAF4')
    b += '<rect x="0" y="440" width="1600" height="160" fill="#E9DFD4"/><rect x="0" y="440" width="1600" height="12" fill="#DCCFC2"/>'
    cols = ['#F5B8A8', '#BFD9EC', '#F2D28A', '#C9E2C3', '#D9C6E8']
    cont = ''
    for i, (x, y) in enumerate(((60, 440), (180, 440), (60, 390), (300, 440), (180, 390), (1260, 440), (1380, 440), (1260, 390), (1500, 440), (1380, 390), (1320, 340))):
        c = cols[i % len(cols)]
        cont += f'<rect x="{x}" y="{y - 48}" width="114" height="48" rx="3" fill="{c}"/>' + ''.join(
            f'<rect x="{x + 10 + k * 16}" y="{y - 42}" width="6" height="36" rx="2" fill="#FFFFFF" opacity=".45"/>' for k in range(6))
    b += cont
    # 항만 크레인
    b += ('<g fill="#F2C27C"><rect x="520" y="200" width="18" height="240"/><rect x="620" y="200" width="18" height="240"/>'
          '<rect x="460" y="190" width="300" height="22" rx="4"/><rect x="560" y="212" width="40" height="30" rx="4"/></g>'
          '<path d="M580 242 V330" stroke="#C9B39C" stroke-width="3"/><rect x="540" y="330" width="80" height="34" rx="3" fill="#BFD9EC"/>')
    # 작은 배
    b += '<path d="M860 420 H1040 L1010 450 H890Z" fill="#F5B8A8"/><rect x="900" y="390" width="60" height="30" rx="4" fill="#FFF6EC"/><rect x="970" y="400" width="40" height="20" rx="3" fill="#BFD9EC"/>'
    return b


def truck_firetown():  # 퀴즈: 소방서가 있는 마을
    b = sky_bits(8)
    b += wave(360, 16, '#E3EEE2', 81)
    b += ''.join(pine(x, 420, h, '#CFE5D4') for x, h in ((60, 130), (140, 100), (1540, 120)))
    # 소방서
    b += ('<rect x="1120" y="250" width="300" height="190" rx="6" fill="#F5C2B6"/><path d="M1100 256 L1270 180 L1440 256Z" fill="#E8A291"/>'
          '<rect x="1150" y="320" width="110" height="120" rx="6" fill="#FFF6EC"/><rect x="1280" y="320" width="110" height="120" rx="6" fill="#FFF6EC"/>'
          + ''.join(f'<rect x="{x}" y="{320 + k * 24}" width="110" height="4" fill="#EBD9CB"/>' for x in (1150, 1280) for k in range(1, 5))
          + '<circle cx="1270" cy="225" r="18" fill="#FFF6EC"/><path d="M1270 214 v22 M1259 225 h22" stroke="#E8A291" stroke-width="5"/>'
          '<rect x="1410" y="150" width="30" height="110" fill="#F5C2B6"/>')
    b += building(200, 440, 150, 150, '#DCE6F2', roof='#C7D7EA') + building(380, 440, 120, 110, '#F1E5C9', roof='#E6D3A8')
    b += road(440, 80)
    b += '<rect x="0" y="520" width="1600" height="80" fill="#EFE3D3"/>'
    b += '<g><rect x="760" y="470" width="10" height="70" fill="#D8C3B0"/><rect x="740" y="456" width="50" height="22" rx="6" fill="#F5A97F"/></g>'  # 소화전
    b += cone(940, 560)
    return b


def truck_warehouse():  # 아기 놀이: 상자가 쌓인 창고
    b = sky_bits(9, clouds=((160, 90, 1), (1300, 70, 1.2)))
    b += ('<path d="M200 440 V230 L520 160 L840 230 V440Z" fill="#E6DDEE"/><path d="M180 236 L520 150 L860 236" fill="none" stroke="#D3C6E2" stroke-width="16" stroke-linejoin="round"/>'
          '<rect x="380" y="290" width="280" height="150" rx="6" fill="#F7F1F8"/>'
          + ''.join(f'<rect x="380" y="{300 + k * 26}" width="280" height="5" fill="#E6DDEE"/>' for k in range(5)))
    b += '<rect x="0" y="440" width="1600" height="160" fill="#EFE3D3"/>'
    boxes = ''
    for x, y, s in ((980, 440, 70), (1050, 440, 70), (1015, 370, 70), (1200, 440, 90), (1290, 440, 60), (1220, 350, 60), (1460, 440, 80)):
        boxes += (f'<rect x="{x}" y="{y - s}" width="{s}" height="{s}" rx="4" fill="#EAC89C"/>'
                  f'<rect x="{x + s / 2 - 7:.0f}" y="{y - s}" width="14" height="{s * 0.4:.0f}" fill="#F7E2C2"/>')
    b += boxes
    b += '<g fill="#E7C9A3"><rect x="40" y="520" width="150" height="14" rx="3"/><rect x="40" y="546" width="150" height="14" rx="3"/><rect x="50" y="534" width="14" height="12"/><rect x="108" y="534" width="14" height="12"/><rect x="166" y="534" width="14" height="12"/></g>'
    return b


def truck_roadworks():  # 따라 쓰기: 새 아스팔트를 까는 길
    b = sky_bits(10)
    b += wave(340, 20, '#E3EEE2', 101)
    b += ''.join(pine(x, 400, h, '#CFE5D4') for x, h in ((100, 120), (1460, 140), (1550, 110)))
    b += '<path d="M0 600 L560 380 H1040 L1600 600Z" fill="#E2DAD3"/>'
    b += '<path d="M0 600 L560 380 H760 L520 600Z" fill="#CFC6BF"/>'  # 새로 깐 길
    b += ''.join(f'<path d="M{800 - k * 26} {390 + k * 46} l{8 + k * 2} 0 l-4 {24 + k * 4} l{-8 - k * 2} 0z" fill="#FFF6EC"/>' for k in range(5))
    b += cone(520, 470) + cone(1080, 470) + cone(1200, 540, 1.2) + cone(380, 560, 1.2)
    b += barrier(1260, 600, 160)
    return b


def truck_bridge():  # 스티커: 강 위에 짓는 다리
    b = sky_bits(11)
    b += water(420, '#D3EAF4')
    b += '<path d="M0 420 C100 380 200 370 340 380 V600 H0Z M1600 420 C1500 380 1400 370 1260 380 V600 H1600Z" fill="#EFE3D3"/>'
    b += '<rect x="300" y="320" width="1000" height="24" rx="6" fill="#E6DDEE"/>'
    b += ''.join(f'<rect x="{x}" y="344" width="30" height="{140}" fill="#E6DDEE"/>' for x in (500, 785, 1070))
    b += '<path d="M780 320 V160 M800 320 V160" stroke="#D3C6E2" stroke-width="10"/>' + ''.join(
        f'<path d="M790 170 L{x} 320" stroke="#D3C6E2" stroke-width="3"/>' for x in (420, 520, 620, 960, 1060, 1160))
    b += '<path d="M1160 320 h120" stroke="#F5A97F" stroke-width="6" stroke-dasharray="14 10"/>'  # 아직 짓는 끝
    b += cone(160, 420) + cone(1420, 420)
    return b


def truck_tower():  # 건물 짓기: 높은 빌딩을 올리는 도시
    b = sky_bits(12, clouds=((120, 80, 1.1), (900, 60, 1), (1420, 110, 1.2)))
    b += ''.join(building(x, 430, w, h, c) for x, w, h, c in (
        (30, 120, 240, '#E6DDEE'), (170, 100, 300, '#DCE6F2'), (290, 110, 200, '#F1DDD6'),
        (1260, 120, 280, '#DCE6F2'), (1400, 90, 220, '#F1DDD6'), (1500, 100, 320, '#E6DDEE')))
    b += scaffold(1110, 430, 130, 240, '#D3C6E2', 5)
    b += tower_crane(1060, 430, 290, 300)
    b += '<rect x="0" y="430" width="1600" height="170" fill="#EFE3D3"/>'
    b += barrier(80, 520, 160) + barrier(1360, 520, 160) + cone(320, 560) + cone(1280, 560)
    return b


SCENES = {
    'jungle': dino_jungle, 'nest': dino_nest, 'canyon': dino_canyon, 'river': dino_river, 'dusk': dino_dusk,
    'city': truck_city, 'quarry': truck_quarry, 'harbor': truck_harbor, 'firetown': truck_firetown,
    'warehouse': truck_warehouse, 'roadworks': truck_roadworks, 'bridge': truck_bridge, 'tower': truck_tower,
}

if __name__ == '__main__':
    for name, fn in SCENES.items():
        (OUT / f'{name}.svg').write_text(svg(fn()))
    print('ok', len(SCENES))
