# 테스트

앱 전체 동작을 브라우저로 직접 눌러 보며 확인하는 테스트예요 (Playwright).

```bash
npm install --no-save playwright && npx playwright install chromium   # 처음 한 번
python3 -m http.server 8123 &                                       # 앱 띄우기
node tests/e2e.cjs                                                  # 테스트 실행
node tests/book-layout.e2e.cjs                                      # 공룡 그림 크기·목록 선택 검사
node tests/english.e2e.cjs                                          # 단계, 그림책, 단어, 무음 퀴즈
node tests/english-turn.e2e.cjs                                     # 삽화 14장과 책장 넘김
node tests/band.e2e.cjs                                             # 연주·별 보상·짝 힌트
node tests/grow.e2e.cjs                                             # 나비·장비 찾기, 성장·완공, 오프라인 이어 하기
node tests/flight.e2e.cjs                                           # 홈 화면, 열기구 끌기, 도장·이어 하기·오프라인
```

확인하는 것: 화면 전환·탭 제목·뒤로 가기, 도감 끌기/방향키, 창 초점 가두기와 복귀,
따라 쓰기 채점, 퀴즈 힌트 사다리와 간격 반복 기록, 스티커 축하, 10칸 상자, 휴대폰 너비 넘침.
퀴즈는 무작위라 여러 번 돌려 보는 것이 좋아요.
