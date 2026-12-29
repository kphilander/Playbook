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

export function currentDirection() {
  const matches = ([id, value]) => document.getElementById(id)?.value.toLowerCase() === value.toLowerCase();
  return Object.keys(gallery.directions).find(id => {
    const d = gallery.directions[id];
    return Object.entries(fieldsFor(gallery.palettes[id], gallery.fonts[d.font])).every(matches);
  });
}

export function initDirections(onChange) {
  const select = document.getElementById('galleryDirection');
  for (const [id, d] of Object.entries(gallery.directions)) {
    select.add(new Option(d.name + ' · ' + gallery.palettes[id].name + ' / ' + d.font, id));
  }
  function preview() {
    const id = select.value, p = gallery.palettes[id], f = gallery.fonts[gallery.directions[id].font];
    const sample = document.getElementById('directionSample');
    Object.assign(sample.style, {background: p.paper, color: p.ink, fontFamily: f.body + ', sans-serif'});
    Object.assign(sample.querySelector('strong').style, {fontFamily: f.heading + ', serif',
      fontWeight: f.weight, fontStyle: f.italic ? 'italic' : 'normal'});
    Object.assign(sample.querySelector('span').style, {background: p.accent, color: p.onAccent});
  }
  const linked = new URLSearchParams(location.search).get('direction');
  const fromGuide = Object.hasOwn(gallery.directions, linked);
  select.value = fromGuide ? linked : currentDirection() || 'playbook';
  preview();
  select.addEventListener('change', preview);
  document.getElementById('applyDirection').addEventListener('click', () => {
    const id = select.value, d = gallery.directions[id];
    const fields = fieldsFor(gallery.palettes[id], gallery.fonts[d.font]);
    for (const [key, value] of Object.entries(fields)) {
      document.getElementById(key).value = value;
      const hex = document.getElementById(key + 'Hex');
      if (hex) hex.value = value;
    }
    document.getElementById('colorPrimary').dispatchEvent(new Event('input'));
    onChange();
    document.getElementById('appliedDirection').textContent = d.name + ' applied. You can fine-tune individual colors and fonts below.';
  });
  return fromGuide;
}
