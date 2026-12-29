// Shared by browser and command-line CSS exports.
export function artValues(adaptive, id, font) {
  const p = adaptive?.palettes?.[id];
  const f = adaptive?.fonts?.[font ?? adaptive?.directions?.[id]?.font];
  if (!p || !f) return '';
  const roles = ['paper','surface','ink','muted','accent','onAccent','dark','onDark','soft'];
  const lines = roles.map(key => {
    const name = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
    return `  --pb-art-${name}: ${p[key]};`;
  });
  lines.push(`  --pb-art-heading: '${f.heading}', ${f.heading === 'Georgia' ? 'serif' : 'sans-serif'};`,
    `  --pb-art-body: '${f.body}', sans-serif;`,
    `  --pb-art-weight: ${f.weight};`,
    `  --pb-art-style: ${f.italic ? 'italic' : 'normal'};`);
  return lines.join('\n');
}
