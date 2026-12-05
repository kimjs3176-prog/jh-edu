// 앱의 모든 나레이션 문장을 모아 tools/tts/lines.json으로 저장해요.
// 사용: (앱 폴더에서 python3 -m http.server 8123 실행 중) node tools/tts/collect.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(process.env.APP_URL || 'http://localhost:8123/');
  const lines = await p.evaluate(async () => (await import('./tools/tts/collect.js')).collect());
  await b.close();
  lines.sort((x, y) => (x.lang + x.text).localeCompare(y.lang + y.text));
  fs.writeFileSync(path.join(__dirname, 'lines.json'), JSON.stringify(lines, null, 0).replace(/},{/g, '},\n{'));
  console.log('lines', lines.length, 'ko', lines.filter((l) => l.lang === 'ko').length, 'en', lines.filter((l) => l.lang === 'en').length);
})();
