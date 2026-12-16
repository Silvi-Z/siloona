// When each web design was first added to Siloona (its first commit), so the
// catalog can show the newest first. A new design gets a line here; one
// without a line counts as newest, so a forgotten line never hides it.
export const DESIGN_ADDED = {
  'bp-angel': '2026-12-16T12:30',
  'bd-plush': '2026-12-14T17:11',
  'gp-tiny': '2026-12-14T16:45',
  'ce-bauble': '2026-12-14T16:35',
  'wd-sky': '2026-12-14T15:45',
  'bd-rip': '2026-12-14T15:29',
  'wd-vow': '2026-12-14T14:59',
  'wd-nur': '2026-12-14T14:44',
  'bd-tooth': '2026-12-14T09:54',
  'gp-bows': '2026-12-14T09:37',
  'bd-space': '2026-12-14T09:27',
  'wd-linen': '2026-12-11T16:09',
  'wd-grove': '2026-12-11T15:56',
  'wd-sage': '2026-12-11T12:30',
  'bd-teddy': '2026-12-11T11:33',
  'wd-wildflower': '2026-12-10T16:56',
  'wd-chapter': '2026-12-10T10:18',
  'wd-sketch': '2026-12-01T16:46',
  'ce-cozy': '2026-11-26T14:48', 'ce-sparkle': '2026-11-26T14:48', 'wd-noir': '2026-11-26T14:48', 'wd-noir-lite': '2026-11-26T14:48',
  'bd-castle': '2026-11-25T16:47', 'bd-dots': '2026-11-25T16:47', 'ce-groovy': '2026-11-25T16:47', 'ce-holly': '2026-11-25T16:47',
  'ce-jingle': '2026-11-25T16:47', 'ce-pine': '2026-11-25T16:47', 'ce-toast': '2026-11-25T16:47', 'ce-truck': '2026-11-25T16:47',
  'wd-chateau': '2026-11-25T16:47',
  'ce-garland': '2026-11-18T09:28', 'wd-cherry': '2026-11-18T09:28', 'wd-mono': '2026-11-18T09:28', 'wd-portrait': '2026-11-18T09:28',
  'wd-rouge': '2026-11-18T09:28',
  'bd-build': '2026-11-12T16:12', 'bd-cars': '2026-11-12T16:12', 'bd-stitch': '2026-11-12T16:12', 'ce-ornament': '2026-11-12T16:12',
  'gp-stork': '2026-11-12T16:12', 'wd-calla': '2026-11-12T16:12', 'wd-line': '2026-11-12T16:12', 'wd-meadow': '2026-11-12T16:12',
  'bd-animals': '2026-11-12T14:32', 'bd-balloons': '2026-11-12T14:32', 'bd-planet': '2026-11-12T14:32', 'bp-blue': '2026-11-12T14:32',
  'card-mouse': '2026-11-12T14:32', 'gp-balloons': '2026-11-12T14:32', 'wd-beige': '2026-11-12T14:32', 'wd-garden': '2026-11-12T14:32',
  'wd-green': '2026-11-12T14:32', 'wd-velvet': '2026-11-12T14:32',
}

// Newest first; designs added together keep their catalog order.
export const newestFirst = (designs) =>
  [...designs].sort((a, b) => (DESIGN_ADDED[b.id] || '9999').localeCompare(DESIGN_ADDED[a.id] || '9999'))
