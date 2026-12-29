import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadBrand } from './brand-config.mjs';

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
