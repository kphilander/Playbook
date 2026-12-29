import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadBrand } from './brand-config.mjs';
import gallery from '../hub/configurator/js/data/adaptive.js';
import { fieldsFor } from '../hub/configurator/js/gallery.js';
import { artValues } from '../hub/configurator/js/art-values.js';
import { gallerySkins } from '../collateral/template-system/gallery.mjs';

const { palettes, fonts, screen } = loadBrand().adaptive;
const css = readFileSync(new URL('../visual-identity/design-tokens.css', import.meta.url), 'utf8');

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i);
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const x = parseInt(pair, 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function readable(fg, bg) {
  const [low, high] = [fg, bg].map(luminance).sort((a, b) => a - b);
  const ratio = (high + 0.05) / (low + 0.05);
  assert.ok(ratio >= 4.5, `${fg} on ${bg} has contrast ${ratio}`);
}

for (const [id, p] of Object.entries(palettes)) {
  test(`${id} artwork text pairs`, () => {
    for (const bg of [p.paper, p.surface, p.soft]) readable(p.ink, bg);
    for (const bg of [p.paper, p.surface]) readable(p.muted, bg);
    readable(p.onAccent, p.accent);
    readable(p.onDark, p.dark);
    const block = css.split(`[data-pb-palette="${id}"] {`)[1].split('}')[0];
    assert.ok(block.includes(`--pb-art-on-accent: ${p.onAccent};`));
  });
}

for (const [id, font] of Object.entries(fonts)) {
  test(`${id} type treatment`, () => {
    const block = css.split(`[data-pb-font="${id}"] {`)[1].split('}')[0];
    assert.ok(block.includes(`--pb-art-heading: '${font.heading}'`));
    assert.ok(block.includes(`--pb-art-body: '${font.body}'`));
    assert.ok(block.includes(`--pb-art-weight: ${font.weight};`));
    assert.ok(block.includes(`--pb-art-style: ${font.italic ? 'italic' : 'normal'};`));
  });
}

for (const [i, mode] of ['light', 'dark'].entries()) {
  test(`${mode} screen text pairs`, () => {
    const block = css.split(`[data-pb-screen="${mode}"] {`)[1].split('}')[0];
    for (const [key, pair] of Object.entries(screen)) {
      assert.ok(block.includes(`--pb-screen-${key}: ${pair[i]};`));
    }
    for (const bg of [screen.paper[i], screen.card[i]]) {
      for (const role of ['ink', 'body', 'muted', 'brand-text', 'academy-text', 'tools-text', 'review-text']) {
        readable(screen[role][i], bg);
      }
    }
    for (const product of ['brand', 'academy', 'tools', 'review']) {
      readable(screen.ink[i], screen[product + '-wash'][i]);
    }
  });
}


const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('hub, deck, brand book and configurator agree with the brand source', () => {
  assert.deepEqual(gallery, loadBrand().adaptive);
  assert.deepEqual(JSON.parse(read('slide-deck/src/generated/adaptive.json')), gallery);
  assert.ok(read('hub/brand-book/assets/directions.js').includes(JSON.stringify(gallery, null, 2)));
  assert.equal(read('hub/design-tokens.css'), css);
  assert.deepEqual(Object.keys(gallery.directions).sort(), Object.keys(palettes).sort());
  assert.equal(gallerySkins.length, Object.keys(palettes).length);
});

for (const [id, direction] of Object.entries(gallery.directions)) {
  test(`${id} exports and Studio skin preserve text pairs and support scope`, () => {
    const p = palettes[id], f = fonts[direction.font];
    const fields = fieldsFor(p, f);
    readable(fields.colorAccent, fields.colorPrimary);
    readable(fields.colorSecondary, fields.colorPrimary);
    readable(fields.colorN500, fields.colorN50);
    readable(fields.colorN300, fields.colorPrimary);
    const values = artValues(gallery, id);
    assert.ok(values.includes('--pb-art-accent: ' + p.accent + ';'));
    assert.ok(values.includes('--pb-art-weight: ' + f.weight + ';'));
    const skin = gallerySkins.find(s => s.id === 'gallery-' + id);
    const sheet = read('collateral/template-system/skins/' + skin.id + '.css');
    for (const selector of sheet.match(/^.*\{/gm)) assert.ok(selector.includes('[data-tier="1"]'));
    assert.ok(sheet.includes('--paper: ' + p.paper + ';'));
    assert.ok(sheet.includes('--media-panel: ' + p.accent + ';'));
    assert.ok(sheet.includes("--display: '" + f.heading + "'"));
  });
}

test('all website examples retain a selectable palette, type and register', () => {
  assert.equal(Object.keys(gallery.designs).length, 14);
  for (const design of Object.values(gallery.designs)) {
    assert.ok(palettes[design.palette] && fonts[design.font], design.name);
    assert.ok(['peer', 'elder', 'authority'].includes(design.voice));
    assert.ok(design.image);
  }
  for (const [palette, p] of Object.entries(palettes)) {
    for (const [font, f] of Object.entries(fonts)) {
      const output = artValues(gallery, palette, font);
      assert.ok(output.includes('--pb-art-accent: ' + p.accent + ';'));
      assert.ok(output.includes('--pb-art-weight: ' + f.weight + ';'));
      assert.ok(output.includes('--pb-art-style: ' + (f.italic ? 'italic' : 'normal') + ';'));
    }
  }
});
