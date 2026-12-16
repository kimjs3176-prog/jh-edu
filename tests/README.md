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
node tests/dino-care.e2e.cjs                                        # 먹이·목욕·놀이·잠, 터치·키보드, 오프라인과 보상
node tests/build-motion.e2e.cjs                                     # 장비별 소재, 층 맞물림과 정비 동작
node tests/build-structure.e2e.cjs                                  # 건물 단면, 무게가 전해지는 경로, 키보드와 오프라인
node tests/flight.e2e.cjs                                           # 홈 화면, 열기구 끌기, 도장·오프라인·같은 여행 두 탭과 의도한 재도전
node tests/coloring.e2e.cjs                                         # 공룡·중장비 색칠, 터치·키보드, 지우기와 오프라인 이어 하기
node tests/trace-guide.e2e.cjs                                      # 글자 한 획씩 터치, 화면 회전, 보상·오프라인·자유 쓰기
```

확인하는 것: 화면 전환·탭 제목·뒤로 가기, 도감 끌기/방향키, 창 초점 가두기와 복귀,
따라 쓰기 채점, 퀴즈 힌트 사다리와 간격 반복 기록, 스티커 축하, 10칸 상자, 휴대폰 너비 넘침.
퀴즈는 무작위라 여러 번 돌려 보는 것이 좋아요.

열기구의 동시 착륙 검사는 브라우저의 Web Locks를 지원하는 최신 버전을 대상으로 해요.
지원하지 않는 브라우저에서는 이미 저장된 기록이 바뀌었는지 다시 확인하지만, 정확히 동시에
저장하는 두 탭을 직렬화할 수는 없어요. 패치 이전 코드가 아직 열린 탭은 다시 열어야
새 착륙 검사를 적용해요. 스티커판 등 다른 기능의 동시 저장 정책은 이 테스트 범위가 아니에요.
