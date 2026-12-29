# Choosing a Playbook visual direction

Start with what the reader came to do. A quick answer about odds might need one bold question on a card. A story about setting limits can use a photograph and a quieter serif heading. Both should make the explanation easy to find and the next step clear.

[Compare the palettes and type treatments locally](specimen.html) · [Explore the website gallery](https://www.playbookrg.com/adoption/)

## What stays recognizable

- Use the supplied [mark and wordmark](../brand-book/03-visual-identity.md). Keep their proportions, type and approved color variants intact.
- Give the reader a clear starting point, a short explanation and a visible next step. Preserve meaningful labels, data typography and access to help across layouts.
- Choose color, display type, crop and composition for the message. A single accent is enough. A neutral piece can rely on scale and space alone.
- For [Tier 2 support](tier-2/README.md), prioritize a calm light surface, direct wording and readable contact details. Leave out games, decorative emphasis and urgency. Review support panels separately in mixed pieces.

## Two ways to choose color

**Product interfaces.** Start with paper, card, ink and body. Use one product color for text on paper or card. Use ink on the corresponding tinted background (wash). Identify the product in words too. Orange remains available for emphasis. The interface can use outlined actions without an orange fill.

| Product | Text on light surfaces | Text on dark surfaces | Light wash | Dark wash |
|---|---|---|---|---|
| Brand | #047857 | #10B981 | #E4F4ED | #0C2A21 |
| Academy | #A02D5D | #FF8DBB | #FAEAF1 | #2A141F |
| Tools | #0369A1 | #38BDF8 | #E3F1FB | #0F2333 |
| Review | #4553A8 | #A3B2FF | #E5E9FC | #1A2138 |

**Campaigns and operator materials.** Choose one gallery palette for the whole piece. Keep paper, ink, muted text, surface, soft tint and the two high-emphasis pairs together. The gallery's Playbook preset has its own paper color. These artwork colors stay fixed when the device theme changes.

| Palette | CSS key | Accent fill | Text on accent | Example |
|---|---|---|---|---|
| Playbook | playbook | #10B981 | #0F1923 | Foundation |
| Cobalt | cobalt | #2459D1 | #FFFFFF | Perspective, Signal, Daylight |
| Courtside | forest | #D8EE79 | #183C32 | Matchday, Common Room, Sideline |
| Ember | ember | #FF835F | #4B241F | Everyday, Fieldnotes, After Hours, Gather |
| Iris | plum | #CABAFA | #32215D | Toolkit |
| Monochrome | mono | #DDE1D9 | #222422 | Index, Open Air |

## Type and composition

| Treatment | Heading | Body | Try it when |
|---|---|---|---|
| Modern | Inter 650 | Source Sans 3 | A player hub needs short labels and scannable cards |
| Editorial | Georgia 400 | Source Sans 3 | A feature or indexed guide needs a natural reading rhythm |
| Expressive | Georgia 400 italic | Inter | A short title sits beside a photograph |
| Precise | Inter 800 | Inter | One question or figure leads a compact layout |

Keep italics in short headings. Use the [bundled fonts](typography/README.md) where available. Georgia uses the reader's installed font with a serif fallback. Check line breaks and glyph coverage in the target language.

For a **type-led** piece, let one question carry the layout, as in Signal. For a **photo-led** piece, anchor the crop to the subject and move copy to a solid reading panel if contrast varies, as in Open Air. For a **tool**, put the action and its consequence together, as in Toolkit. A photo is optional.

When reproducing [English editorial masters](../collateral/editorial/README.md), preserve Offset and its compact, photo and support exceptions. For a new adaptation, record the source edition, palette, type, layout and any crop changes. Existing experiments retain their study status.

## From preview to export

1. Compare palette and type in the [interactive brand book](../hub/brand-book/index.html#color). The 14 website examples supply starting pairs. Mix any of the six palettes with any of the four type treatments in the [configurator](../hub/configurator/index.html). Use the color step to apply a direction, then edit individual fields. The preview selector alone leaves a saved configuration intact.
2. Download YAML for a configured fork or CSS for an existing template. A matched palette and type export as `visual_direction` and `visual_font`. These set the artwork roles independently. The six Studio skins are curated pairs. The website gallery holds the complete page layouts and photographs. Hand edits to its defining fields switch to custom color and font values. Dark templates use a light accent on dark surfaces, including a pale Cobalt tint. The gallery button uses white on cobalt.
3. For a standalone campaign, [open Studio](../collateral/studio/index.html?skin=gallery-cobalt&compare=gallery-ember). Choose a template, compare two styles, then export the selected side and keep the recipe. Gallery skins preserve support layouts. Review the [contrast matrix](color/adaptive-contrast.md) and check the exported file.
4. For an operator rebrand, see the [white-label examples](../variants/README.md). Use the supplied Playbook logo for Playbook work. Keep formal marks and data typography independent of campaign type.

## Apply the tokens

Import [design-tokens.css](design-tokens.css). Put the attributes on the container that consumes the variables. The attributes expose values only. Existing exports, logos and default CSS stay unchanged.

```html
<article data-pb-palette="cobalt" data-pb-font="editorial">
  <h2>How do the odds work?</h2>
  <p>Compare the chance of winning with what the game pays.</p>
</article>
```

```css
[data-pb-palette] {
  background: var(--pb-art-paper);
  color: var(--pb-art-ink);
  font-family: var(--pb-art-body);
}
[data-pb-font] h2 {
  font-family: var(--pb-art-heading);
  font-weight: var(--pb-art-weight);
  font-style: var(--pb-art-style);
}
[data-pb-screen] .academy {
  background: var(--pb-screen-card);
  color: var(--pb-screen-academy-text);
}
```

Set `data-pb-screen="light"` or `"dark"` from the interface theme. Pair accent with on-accent and dark with on-dark. Use muted text on paper or surface. Keep status meanings distinct from product colors and use labels alongside color. Check normal text at 4.5:1, large text and meaningful UI graphics at 3:1. Test actual crops, focus indicators, zoom and narrow layouts separately.

## Maintenance

The [gallery](https://github.com/kphilander/PlaybookRG/blob/493f743dbe6dd06e80cba76b8a8fdb1696a32982/lib/adoption/design-gallery.ts) and [screen colors](https://github.com/kphilander/PlaybookRG/blob/493f743dbe6dd06e80cba76b8a8fdb1696a32982/app/globals.css) are pinned references. The values in [adaptive](../_brand.yml) are a snapshot. When the site evolves, compare the two sources, update the configuration and tables, run `npm run generate` and `npm run test:adaptive`, then inspect the specimen. The tests cover the listed solid text pairs.
