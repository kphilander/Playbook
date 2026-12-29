import gallery from './data/adaptive.js';

// Legacy templates put secondary and accent on a dark canvas. A pale tint
// carries the accent there when the gallery's button uses white lettering.
export function fieldsFor(p, f) {
  return {
    colorPrimary: p.dark,
    colorSecondary: p.onAccent === '#FFFFFF' ? p.soft : p.accent,
    colorAccent: p.onAccent === '#FFFFFF' ? p.soft : p.accent,
    colorN900: p.ink, colorN700: p.muted, colorN500: p.muted,
    colorN300: p.soft, colorN100: p.soft, colorN50: p.paper,
    fontHeading: f.heading, fontBody: f.body,
  };
}

// Match applied fields only. Previewing a choice must never change exports.
export function currentFont() {
  const family = id => document.getElementById(id)?.value;
  return Object.keys(gallery.fonts).find(id => {
    const f = gallery.fonts[id];
    return f.heading === family('fontHeading') && f.body === family('fontBody');
  });
}

export function currentDirection() {
  const font = currentFont();
  if (!font) return;
  const matches = ([id, value]) => document.getElementById(id)?.value.toLowerCase() === value.toLowerCase();
  return Object.keys(gallery.directions).find(id => {
    return Object.entries(fieldsFor(gallery.palettes[id], gallery.fonts[font])).every(matches);
  });
}

export function initDirections(onChange) {
  const select = document.getElementById('galleryDirection');
  const type = document.getElementById('galleryFont');
  for (const id of Object.keys(gallery.fonts)) type.add(new Option(id[0].toUpperCase() + id.slice(1), id));
  for (const id of Object.keys(gallery.directions)) {
    select.add(new Option(gallery.palettes[id].name, id));
  }
  function preview() {
    const id = select.value, p = gallery.palettes[id], f = gallery.fonts[type.value];
    const sample = document.getElementById('directionSample');
    Object.assign(sample.style, {background: p.paper, color: p.ink, fontFamily: f.body + ', sans-serif'});
    Object.assign(sample.querySelector('strong').style, {fontFamily: f.heading + ', serif',
      fontWeight: f.weight, fontStyle: f.italic ? 'italic' : 'normal'});
    Object.assign(sample.querySelector('span').style, {background: p.accent, color: p.onAccent});
  }
  const linked = new URLSearchParams(location.search).get('direction');
  const fromGuide = Object.hasOwn(gallery.directions, linked);
  select.value = fromGuide ? linked : currentDirection() || 'playbook';
  const requestedFont = new URLSearchParams(location.search).get('font');
  type.value = fromGuide && Object.hasOwn(gallery.fonts, requestedFont)
    ? requestedFont : gallery.directions[select.value].font;
  preview();
  select.addEventListener('change', () => {
    type.value = gallery.directions[select.value].font;
    preview();
  });
  type.addEventListener('change', preview);
  document.getElementById('applyDirection').addEventListener('click', () => {
    const id = select.value;
    const fields = fieldsFor(gallery.palettes[id], gallery.fonts[type.value]);
    for (const [key, value] of Object.entries(fields)) {
      document.getElementById(key).value = value;
      const hex = document.getElementById(key + 'Hex');
      if (hex) hex.value = value;
    }
    document.getElementById('colorPrimary').dispatchEvent(new Event('input'));
    onChange();
    document.getElementById('appliedDirection').textContent = gallery.palettes[id].name + ' / ' + type.selectedOptions[0].text + ' applied. You can fine-tune individual colors and fonts below.';
  });
  return fromGuide;
}
