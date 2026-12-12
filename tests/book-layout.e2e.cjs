// APP_URL must point to a running local static server.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const app = new URL(process.env.APP_URL || 'http://localhost:8123/');
app.hash = '/book';

async function geometry(page) {
  return page.locator('.screen.book').evaluate((book) => {
    const art = book.querySelector('.card-art');
    const svg = art.querySelector('svg');
    const rect = svg.getBoundingClientRect();
    return {
      top: book.scrollTop,
      visibleHeight: Math.min(rect.bottom, book.clientHeight) - Math.max(rect.top, 0),
      width: rect.width,
      height: rect.height,
      artHeight: art.clientHeight,
      name: svg.getAttribute('aria-label'),
    };
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  try {
    for (const viewport of [
      { width: 390, height: 500 },
      { width: 390, height: 720 },
      { width: 768, height: 950 },
      { width: 740, height: 360 },
      { width: 1024, height: 600 },
    ]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      await page.goto(app.href, { waitUntil: 'domcontentloaded' });
      await page.locator('.card-art svg').waitFor({ state: 'attached' });
      const assertArt = (g) => {
        const detail = JSON.stringify({ viewport, ...g });
        assert.equal(g.top, 0, detail);
        assert.ok(g.width > 100 && g.height > 100 && g.artHeight > 100 && g.visibleHeight > 100, detail);
      };
      const initial = await geometry(page);
      assertArt(initial);
      const alternate = page.locator('.book-strip [role="tab"]').nth(1);
      await alternate.click();
      const next = await geometry(page);
      assertArt(next);
      assert.ok(next.name && next.name !== initial.name);
      assert.equal(await alternate.getAttribute('aria-selected'), 'true');
      console.log(`PASS ${viewport.width}x${viewport.height}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
