# 공룡 말놀이 · Dino Words

공룡과 함께 **한글 · 영어 · 숫자**를 배우는 어린이용 태블릿 학습 앱입니다.
설치 없이 브라우저에서 열 수 있고, 홈 화면에 추가하면 앱처럼 전체 화면으로 실행되며 오프라인에서도 동작합니다(PWA).

## 구성

첫 화면은 **대시보드**입니다. 왼쪽 풍경 속 공룡을 누르면 한국어와 영어로 인사하고, 오른쪽 블록을 누르면 그 위치에서 화면이 커지며 세부 메뉴로 전환됩니다.

| 메뉴 | 내용 |
|---|---|
| 공룡 도감 · Dino Book | 공룡 9종의 한국어/영어 이름, 먹이, 크기, 이야기. 공룡을 누르면 말하고, 손가락으로 넘겨 봐요 |
| 한글 놀이 · Hangul | 자음 14자 카드(공룡 세계 낱말과 영어 뜻), 자음+모음으로 **글자 만들기** |
| ABC 놀이 · ABC | A–Z 카드와 낱말, 한국어 뜻 |
| 숫자 놀이 · Numbers | 1–10을 고유어(하나)·한자어(일)·영어(one)로. 공룡을 눌러 세기, **10칸 상자로 몇 마리인지 맞히기** |
| 퀴즈 · Quiz | 듣고 그림 고르기, 그림 보고 영어/한국어 고르기, 뜻 연결하기 (8문제씩) |
| 따라 쓰기 · Writing | 한글 자음 · 알파벳 · 숫자를 손가락으로 따라 쓰면 자동으로 채점 |
| 스티커 · Stickers | 별 5개마다 공룡 스티커 1장 |

### 교육 설계
- **두 언어 색 고정**: 한국어는 항상 주황, 영어는 항상 보라로 표시해 아이가 색으로 언어를 구분합니다.
- **이중 부호화(Dual coding)**: 그림 + 글자 + 소리를 항상 함께 보여 줍니다.
- **인출 연습(Retrieval practice)**: 퀴즈는 같은 낱말을 소리→그림, 그림→낱말, 한국어→영어 등 여러 방향으로 묻습니다.
- **틀려도 괜찮은 피드백**: 틀리면 그 보기만 흐려지고 다시 고를 수 있습니다. 점수를 깎지 않습니다.
- **10칸 상자(텐프레임)**: 수를 5와 나머지로 나눠 보게 하는 유아 수학 교구 방식입니다.

## 실행 방법

```bash
# 이 폴더에서
python3 -m http.server 8080
# 태블릿과 같은 와이파이에서 http://<컴퓨터 IP>:8080 접속
```

GitHub Pages로 배포하면 태블릿에서 바로 열 수 있습니다(Settings → Pages → 브랜치 선택).
태블릿에서 열고 **공유 → 홈 화면에 추가**(iPad Safari) 또는 **메뉴 → 앱 설치**(Android Chrome)를 누르면 앱처럼 설치됩니다.

> 발음은 기기에 들어 있는 음성 합성을 사용합니다. 한국어 음성이 없는 기기라면 설정에서 한국어 음성을 내려받아 주세요.

## 파일 구조

```
index.html            앱 진입점
manifest.webmanifest  설치용 앱 정보
sw.js                 오프라인 캐시 (파일을 고치면 CACHE 버전을 올려 주세요)
css/app.css           디자인과 움직임
js/app.js             화면 전환(라우터)과 8개 화면
js/data.js            학습 콘텐츠 (공룡·한글·ABC·숫자) ← 내용 추가는 여기서
js/dinos.js           공룡 일러스트(SVG를 코드로 그림)
js/audio.js           발음(음성 합성)과 효과음(합성)
js/store.js           별·스티커·학습 기록 저장(기기 안에만 저장)
js/learning.js        간격 반복(익힘 단계)과 문제 고르기
tests/e2e.cjs         브라우저 자동 테스트
LICENSES.md           저작권과 사용한 재료 안내
```

## 저작권
그림·효과음·아이콘은 모두 직접 만든 것이고, 글꼴은 SIL OFL 무료 글꼴입니다. 자세한 내용은 [LICENSES.md](LICENSES.md)를 보세요.

## GitHub에서 찾아 적용한 스킬
| 스킬 (저장소) | 앱에 적용한 것 |
|---|---|
| spaced-practice-scheduler, retrieval-practice-generator (michaelseth/claude-education-skills) | 낱말별 익힘 단계(상자 0~4)와 1·2·4·7일 간격 복습, 익힐수록 어려워지는 문제(첫 글자 떠올리기) |
| adaptive-hint-sequence-designer (같은 저장소) | 한 번 틀리면 단서 하나, 두 번 틀리면 정답을 보여 주고 함께 따라 말하기 |
| self-efficacy-builder-sequence (같은 저장소) | 아는 낱말로 시작하기, 능력 대신 노력·방법 칭찬, 오늘 익힌 낱말과 진도 보여 주기 |
| gestures (emilkowalski/skills) | 도감 카드가 손가락을 1:1로 따라오고 거리·속도로 넘김 |
| web-design-guidelines (vercel-labs/agent-skills) | 두 번 탭 지연 제거, 시트 스크롤 가두기, 마우스 기기 hover, 제목 줄바꿈 |
| accessibility (KreerC/accessibility.md) | 화면별 탭 제목, 제목 구조(h1), WCAG 근거 주석 |
| webapp-testing (anthropics/skills) | 브라우저 자동 테스트 `tests/e2e.cjs` |

스킬 문서는 참고 자료로 읽고 원리만 적용했으며, 코드나 문서를 복사하지 않았어요.

## 사용한 스킬과 플러그인
- **ui-design-review** 플러그인(ui-review): 태블릿 가로·세로·휴대폰 크기에서 화면을 직접 띄워 디자인 리뷰
- **icons8** 플러그인(ux-check): 키보드 조작, 창 초점, 뒤로 가기, 터치 크기(44px), 글자 대비 점검 후 수정
- **frontend-design** 스킬: 색·글꼴·레이아웃 설계 원칙
- **icons8 motion** 스킬: 화면 전환과 누름 효과의 움직임 값(easing, 시간, 움직임 줄이기 설정 대응)
- **onlyfonts** 플러그인: 무료 한글 글꼴 선정(Bagel Fat One, Pretendard)
- 교육 설계: 이중 부호화, 인출 연습, 텐프레임 등 학습과학 원칙 반영
- 플러그인 마켓에서 찾았지만 아직 설치되지 않은 추천 플러그인: **Claude Education Skills Library**(교육 설계 스킬 165종), **audit-suite**(web-animation-design 포함), **Very Good AI Flutter Plugin**(나중에 네이티브 앱으로 만들 때)
