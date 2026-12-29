#!/usr/bin/env node
/**
 * validate-brand.mjs — Validates _brand.yml configuration
 *
 * Checks that all required fields are present, hex colors are valid,
 * semantic color references resolve correctly, and fonts are defined.
 *
 * Usage:  node lib/validate-brand.mjs
 * Exit code: 0 = valid, 1 = errors found
 */

import { loadBrand } from './brand-config.mjs';

let errors = 0;
let warnings = 0;

function error(msg) { console.error(`  ✗ ${msg}`); errors++; }
function warn(msg) { console.warn(`  ⚠ ${msg}`); warnings++; }
function ok(msg) { console.log(`  ✓ ${msg}`); }

console.log('Validating _brand.yml...\n');

const brand = loadBrand();

if (brand.visual_direction && !brand.adaptive?.directions?.[brand.visual_direction]) {
  error('visual_direction must identify a configured gallery direction');
}
if (brand.visual_font && (!brand.visual_direction || !brand.adaptive?.fonts?.[brand.visual_font])) {
  error('visual_font needs a registered type treatment and palette');
}
if (brand.adaptive) {
  const { palettes, directions, fonts, screen } = brand.adaptive;
  for (const [id, choice] of Object.entries(directions || {})) {
    if (!palettes?.[id] || !fonts?.[choice.font]) error('Incomplete direction: ' + id);
  }
  const hex = value => /^#[a-f0-9]{6}$/i.test(value);
  for (const [id, colors] of Object.entries(palettes || {})) {
    if (!directions?.[id]) error('Missing direction for ' + id);
    for (const role of ['paper','ink','surface','muted','dark','onDark','accent','onAccent','soft']) {
      if (!hex(colors[role])) error('Invalid gallery color: ' + id + '.' + role);
    }
  }
  for (const [key, pair] of Object.entries(screen || {})) {
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(hex)) error('Invalid screen pair: ' + key);
  }
}

// ─── Meta ──────────────────────────────────────────────────
console.log('Meta:');
if (!brand.meta?.program_name) error('meta.program_name is required');
else ok(`program_name: "${brand.meta.program_name}"`);

if (!brand.meta?.organization) warn('meta.organization is "Your Company Name" — update for your brand');
else if (brand.meta.organization === 'Your Company Name') warn('meta.organization is still default');
else ok(`organization: "${brand.meta.organization}"`);

if (!brand.meta?.license) warn('meta.license not set');
else ok(`license: ${brand.meta.license}`);

// ─── Color Palette ──────────────────────────────────────────
console.log('\nColor palette:');
const palette = brand.color?.palette || {};
const requiredColors = ['primary', 'secondary', 'accent', 'neutral_900', 'neutral_50', 'white'];
const hexRegex = /^#[0-9A-Fa-f]{6}$/;

for (const key of requiredColors) {
  if (!palette[key]) {
    error(`color.palette.${key} is required`);
  } else if (!hexRegex.test(palette[key])) {
    error(`color.palette.${key} = "${palette[key]}" is not a valid hex color`);
  } else {
    ok(`${key}: ${palette[key]}`);
  }
}

// Check all palette values are valid hex
const totalColors = Object.entries(palette).length;
const validColors = Object.entries(palette).filter(([, v]) => hexRegex.test(v)).length;
if (validColors === totalColors) {
  ok(`All ${totalColors} palette colors are valid hex`);
} else {
  error(`${totalColors - validColors} palette colors have invalid hex format`);
}

// ─── Color Aliases ──────────────────────────────────────────
console.log('\nColor aliases:');
const aliases = brand.color?.aliases || {};
const aliasCount = Object.entries(aliases).length;
let brokenAliases = 0;

for (const [alias, paletteKey] of Object.entries(aliases)) {
  if (!palette[paletteKey]) {
    error(`alias "${alias}" → "${paletteKey}" doesn't exist in palette`);
    brokenAliases++;
  }
}

if (brokenAliases === 0) {
  ok(`All ${aliasCount} aliases resolve correctly`);
}

// ─── Semantic Colors ────────────────────────────────────────
console.log('\nSemantic colors:');
const semantic = brand.color?.semantic || {};
let brokenRefs = 0;

for (const [key, ref] of Object.entries(semantic)) {
  if (!palette[ref]) {
    error(`semantic.${key} → "${ref}" doesn't exist in palette`);
    brokenRefs++;
  }
}

if (brokenRefs === 0) {
  ok(`All ${Object.entries(semantic).length} semantic references resolve correctly`);
}

// ─── Typography ──────────────────────────────────────────────
console.log('\nTypography:');
const fonts = brand.typography?.fonts || {};
const requiredFonts = ['heading', 'body'];

for (const role of requiredFonts) {
  if (!fonts[role]) {
    error(`typography.fonts.${role} is required`);
  } else if (!fonts[role].family) {
    error(`typography.fonts.${role}.family is required`);
  } else {
    ok(`${role}: "${fonts[role].family}"`);
  }
}

const scale = brand.typography?.scale || {};
if (Object.entries(scale).length === 0) {
  warn('typography.scale is empty');
} else {
  ok(`Type scale: ${Object.entries(scale).length} sizes defined`);
}

// ─── Helplines ───────────────────────────────────────────────
console.log('\nHelplines:');
const helplines = brand.helplines || {};
if (!helplines.default && !helplines['united-states']) {
  warn('No helpline configured (neither default nor united-states)');
} else {
  const hl = brand.helpline();
  if (hl.number) ok(`Default helpline: ${hl.number}`);
  else warn('Default helpline has no phone number');
}

// ─── Minimum Gambling Age ────────────────────────────────────
console.log('\nMinimum gambling age:');
const ages = brand.legal?.minimum_gambling_age || {};
if (ages.default == null) {
  warn('legal.minimum_gambling_age.default not set (code falls back to 18)');
} else {
  ok(`default: ${ages.default}`);
}

// Sub-region ages use combined keys (e.g. canada-british-columbia: 19).
// Verify each one resolves through minAge(jurisdiction, subRegion).
let subRegionAges = 0;
let subRegionAgeErrors = 0;
for (const [jurisdiction, juris] of Object.entries(helplines)) {
  if (jurisdiction === 'default' || typeof juris !== 'object' || juris === null) continue;
  for (const [subRegion, entry] of Object.entries(juris)) {
    if (typeof entry !== 'object' || entry === null) continue;
    const combinedKey = `${jurisdiction}-${subRegion}`;
    if (ages[combinedKey] == null) continue;
    subRegionAges++;
    const resolved = brand.minAge(jurisdiction, subRegion);
    if (resolved !== ages[combinedKey]) {
      error(`minAge("${jurisdiction}", "${subRegion}") = ${resolved} — expected ${ages[combinedKey]} from key "${combinedKey}"`);
      subRegionAgeErrors++;
    }
  }
}
if (subRegionAges > 0 && subRegionAgeErrors === 0) {
  ok(`All ${subRegionAges} sub-region age keys resolve through minAge()`);
}

// ─── Brand Pillars ───────────────────────────────────────────
console.log('\nBrand pillars:');
const pillars = brand.brand_pillars || [];
if (pillars.length < 2) {
  warn(`Only ${pillars.length} pillar(s) defined (expected 2)`);
} else {
  ok(`${pillars.length} pillars: ${pillars.map(p => p.name).join(', ')}`);
}

// ─── Messaging ───────────────────────────────────────────────
console.log('\nMessaging:');
const taglines = brand.messaging?.taglines || {};
const taglineCount = Object.values(taglines).flat().length;
if (taglineCount === 0) {
  warn('No taglines defined');
} else {
  ok(`${taglineCount} taglines across ${Object.keys(taglines).length} categories`);
}

// ─── Summary ─────────────────────────────────────────────────
console.log(`\n${'─'.repeat(50)}`);
if (errors === 0 && warnings === 0) {
  console.log('✓ Brand configuration is valid!');
} else if (errors === 0) {
  console.log(`✓ Valid with ${warnings} warning(s)`);
} else {
  console.log(`✗ ${errors} error(s), ${warnings} warning(s)`);
}

process.exit(errors > 0 ? 1 : 0);
