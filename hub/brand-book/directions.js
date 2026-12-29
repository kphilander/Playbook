(() => {
  const { palettes, fonts, directions, screen } = window.playbookDirections;
  const get = id => document.getElementById(id);
  const palette = get('artPalette'), type = get('artFont');
  for (const [id, value] of Object.entries(palettes)) palette.add(new Option(value.name, id));
  for (const id of Object.keys(fonts)) type.add(new Option(id[0].toUpperCase() + id.slice(1), id));
  function render() {
    const p = palettes[palette.value], f = fonts[type.value];
    const example = get('artExample');
    Object.assign(example.style, { background: p.paper, color: p.ink, fontFamily: f.body + ', sans-serif' });
    Object.assign(example.querySelector('strong').style, { fontFamily: f.heading + ', serif',
      fontWeight: f.weight, fontStyle: f.italic ? 'italic' : 'normal' });
    Object.assign(get('artTag').style, { background: p.accent, color: p.onAccent });
    get('artName').textContent = p.name + ' / ' + type.selectedOptions[0].text;
    get('artRoles').textContent = `Paper ${p.paper} · Ink ${p.ink} · Accent ${p.accent} · Label ${p.onAccent}`;
    get('configureDirection').href = '../configurator/?direction=' + palette.value;
  }
  function choose() {
    type.value = directions[palette.value].font;
    render();
  }
  palette.onchange = choose;
  type.onchange = render;
  choose();
  screen.paper.forEach((color, i) => {
    const row = document.createElement('div');
    row.style.background = color;
    for (const name of ['Brand', 'Academy', 'Tools', 'Review']) {
      const span = document.createElement('span');
      span.textContent = name;
      span.style.color = screen[name.toLowerCase() + '-text'][i];
      row.append(span);
    }
    get('productPairs').append(row);
  });
})();
