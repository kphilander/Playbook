(() => {
  const { designs, palettes, fonts, directions, screen } = window.playbookDirections;
  const get = id => document.getElementById(id);
  const design = get('artDesign');
  design.add(new Option('Custom pairing', ''));
  for (const [id, d] of Object.entries(designs)) design.add(new Option(d.name, id));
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
    const layout = designs[design.value];
    const params = new URLSearchParams({ design: design.value || 'foundation', palette: palette.value, font: type.value });
    if (layout) params.set('voice', layout.voice);
    get('siteExample').href = 'https://www.playbookrg.com/adoption/?' + params;
    get('configureDirection').href = '../configurator/?direction=' + palette.value + '&font=' + type.value;
    const labels = ['Paper', 'Ink', 'Accent', 'Label'];
    const colors = [p.paper, p.ink, p.accent, p.onAccent];
    get('refPalette').textContent = p.name;
    get('refChips').replaceChildren(...colors.map((color, i) => {
      const chip = document.createElement('div');
      chip.className = 'qr-swatch';
      chip.style.backgroundColor = color;
      chip.title = labels[i] + ' ' + color;
      return chip;
    }));
    get('refValues').textContent = colors.map((c, i) => labels[i] + ' ' + c).join(' · ');
    get('refType').textContent = type.selectedOptions[0].text;
    get('refFamilies').textContent = `Heading · ${f.heading} ${f.weight}${f.italic ? ' italic' : ''}. Body · ${f.body}. Data · Source Code Pro.`;
  }
  design.onchange = () => {
    const example = designs[design.value];
    if (!example) return;
    palette.value = example.palette;
    type.value = example.font;
    render();
  };
  function choose() {
    design.value = '';
    type.value = directions[palette.value].font;
    render();
  }
  palette.onchange = choose;
  type.onchange = () => { design.value = ''; render(); };
  design.value = 'foundation';
  design.onchange();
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
