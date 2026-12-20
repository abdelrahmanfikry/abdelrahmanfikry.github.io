// Takes a fresh screenshot of every project's live site before the build, so
// the cards always show what is really online. Runs in GitHub Actions; a site
// that fails to load keeps the card's drawn diagram instead.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { DEFAULT_PROJECTS } from '../src/lib/defaults.js';

mkdirSync('public/work', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
for (const p of DEFAULT_PROJECTS) {
  if (!p.link || !/^work\//.test(p.image || '')) continue;
  try {
    await page.goto(p.link, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `public/${p.image}`, type: 'jpeg', quality: 80 });
    console.log('shot', p.image);
  } catch (e) { console.log('skip', p.link, e.message); }
}
await browser.close();
