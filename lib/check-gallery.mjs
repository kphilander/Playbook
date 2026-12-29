/** Run against a local HTTP server rooted at the repository, like the Studio checks. */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { loadBrand } from './brand-config.mjs';

const require = createRequire(new URL('../collateral/render/package.json', import.meta.url));
const browser = await require('puppeteer').launch({ headless: true });
const root = new URL(process.argv[2] || 'http://127.0.0.1:8765/');
const { palettes, directions, fonts } = loadBrand().adaptive;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setRequestInterception(true);
  page.on('request', r => r.url().startsWith(root.origin + '/') || /^(data:|blob:)/.test(r.url()) ? r.continue() : r.abort());
  await page.goto(new URL('hub/brand-book/index.html', root).href);
  for (const width of [375,1280]) {
    await page.setViewport({width,height:900});
    for (const [key, d] of Object.entries(directions)) {
      await page.select('#artPalette', key);
      assert.equal(await page.$eval('#artFont', e => e.value), d.font);
      assert.ok(await page.$eval('.directions', e => e.scrollWidth <= e.clientWidth), key);
    }
  }
  await page.select('#artPalette', 'ember');
  await page.goto(await page.$eval('#configureDirection', e => e.href));
  await page.waitForSelector('#galleryDirection option');
  assert.equal(await page.$eval('#galleryDirection', e => e.value), 'ember');
  await page.waitForSelector('#applyDirection', {visible:true, timeout:4000});
  for (const [key, d] of Object.entries(directions)) {
    await page.select('#galleryDirection', key);
    await page.$eval("#applyDirection", el => el.scrollIntoView({block:"center",behavior:"instant"}));
    await page.click('#applyDirection');
    const result = await page.evaluate(async () => {
      const { generateFullYaml, buildBrandObject } = await import('./js/yaml-export.js');
      const { generateFullCss } = await import('./js/css-export.js');
      const { importBrandYaml } = await import('./js/yaml-import.js');
      const before = buildBrandObject().visual_direction;
      const yaml = generateFullYaml();
      document.getElementById('colorAccent').value = '#888888';
      const edited = buildBrandObject().visual_direction;
      const loaded = importBrandYaml(yaml);
      const brand = buildBrandObject();
      return { before, loaded, edited, id:brand.visual_direction, heading:brand.typography.fonts.heading.family,
        logo:brand.logo.font, css:generateFullCss() };
    });
    assert.equal(result.before, key);
    assert.ok(result.loaded.ok, result.loaded.error);
    assert.equal(result.edited, undefined);
    assert.equal(result.id, key);
    assert.equal(result.heading, fonts[d.font].heading);
    assert.equal(result.logo, 'Inter');
    assert.ok(result.css.includes('--pb-art-accent: ' + palettes[key].accent + ';'));
  }
  assert.deepEqual(errors, []);
  console.log('PASS: brand guide at two widths, configurator handoff, six YAML round trips and CSS exports.');
} finally {
  await browser.close();
}
