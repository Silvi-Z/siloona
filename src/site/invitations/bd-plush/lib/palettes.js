// The plush's colours (data.palette): the fur of the envelope and the bands
// (SVG gradients in components/Plush.jsx) and the matching accent of the
// words (--wine) and the deepest shade (--deep, the envelope's creases).
// Chosen on the preview page (pages/InvitationPreview.jsx, PaletteSwitch),
// kept with the visitor's edits, so the order — and the invitation made
// from it — has the same colours. Every accent stays dark enough to read
// on the cream page; every fur dark enough for the light words on it.
export const PALETTES = [
  {
    id: 'wine', swatch: '#6B0F1C', name: { hy: 'Բորդո', ru: 'Бордо', en: 'Burgundy' },
    accent: '#6B0F1C', deep: '#3E0710',
    back: ['#5A0C16', '#3A060D'], pocket: ['#8A1A2A', '#6C1120', '#4A0912'],
    flap: ['#821A2B', '#6A1120', '#560C17'], band: ['#701425', '#5C0E1A', '#470912'],
  },
  {
    id: 'emerald', swatch: '#1F503C', name: { hy: 'Զմրուխտ', ru: 'Изумруд', en: 'Emerald' },
    accent: '#1F4D3A', deep: '#0E2A1F',
    back: ['#1C4A37', '#0F2C20'], pocket: ['#2E6B51', '#1F503C', '#123426'],
    flap: ['#2A644B', '#1E4D3A', '#163C2D'], band: ['#245A44', '#1A4634', '#113224'],
  },
  {
    id: 'navy', swatch: '#1F3260', name: { hy: 'Մուգ կապույտ', ru: 'Тёмно-синий', en: 'Navy' },
    accent: '#1E2F55', deep: '#0D1730',
    back: ['#1B2B4E', '#0E1830'], pocket: ['#2D4377', '#1F3260', '#121F40'],
    flap: ['#2A3F70', '#1E305C', '#17264A'], band: ['#24386A', '#1A2B54', '#111D3C'],
  },
  {
    id: 'chocolate', swatch: '#553422', name: { hy: 'Շոկոլադ', ru: 'Шоколад', en: 'Chocolate' },
    accent: '#4E2E1F', deep: '#2A170E',
    back: ['#4A2B1C', '#2C180F'], pocket: ['#6E4630', '#553422', '#3A2216'],
    flap: ['#68412C', '#523221', '#40261A'], band: ['#5E3A27', '#4A2D1E', '#351F14'],
  },
  {
    id: 'rose', swatch: '#8E3D57', name: { hy: 'Փոշոտ վարդ', ru: 'Пыльная роза', en: 'Dusty rose' },
    accent: '#7E3149', deep: '#4E1A2B',
    back: ['#7C3048', '#521C2E'], pocket: ['#A84E6A', '#8E3D57', '#6A2B40'],
    flap: ['#A24A66', '#8A3B54', '#723046'], band: ['#9A4560', '#823850', '#682B3F'],
  },
]

export const paletteOf = (id) => PALETTES.find((p) => p.id === id) || PALETTES[0]
