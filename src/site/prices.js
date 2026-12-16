// Prices for every design, in whole Armenian drams (AMD).
//
// This is the ONLY place prices are set. It is plain data with no imports
// on purpose: the catalog (designCatalog.js) shows these numbers, and the
// payment server (api/_lib/orders.js) reads the same file to work out what
// an order costs. The amount a browser sends is never trusted.
//
//   diy       the customer edits the invitation themselves in the dashboard
//   assisted  Siloona prepares the invitation for the customer
//
// null = no price set yet. The catalog then says the price is being
// confirmed, and the checkout takes the order as a request with no online
// payment. Never put in a price that hasn't been confirmed.
export const DESIGN_PRICES = {
  'wd-beige': { diy: 9900, assisted: 17900 },
  'wd-green': { diy: 9900, assisted: 17900 },
  'wd-garden': { diy: 9900, assisted: 17900 },
  'wd-velvet': { diy: 9900, assisted: 17900 },
  'wd-line': { diy: 9900, assisted: 17900 },
  'wd-sketch': { diy: 9900, assisted: 17900 },
  'wd-calla': { diy: 9900, assisted: 17900 },
  'wd-chapter': { diy: 9900, assisted: 17900 },
  'wd-wildflower': { diy: 9900, assisted: 17900 },
  'wd-meadow': { diy: 9900, assisted: 17900 },
  'wd-mono': { diy: 9900, assisted: 17900 },
  'wd-rouge': { diy: 9900, assisted: 17900 },
  'wd-cherry': { diy: 9900, assisted: 17900 },
  'wd-portrait': { diy: 9900, assisted: 17900 },
  'bd-animals': { diy: 9900, assisted: 17900 },
  'bd-planet': { diy: 9900, assisted: 17900 },
  'bd-balloons': { diy: 9900, assisted: 17900 },
  'bd-stitch': { diy: 9900, assisted: 17900 },
  'bd-cars': { diy: 9900, assisted: 17900 },
  'bd-build': { diy: 9900, assisted: 17900 },
  'bd-castle': { diy: 9900, assisted: 17900 },
  'bd-dots': { diy: 9900, assisted: 17900 },
  'bd-teddy': { diy: 9900, assisted: 17900 },
  'bd-space': { diy: 9900, assisted: 17900 },
  'bd-tooth': { diy: 9900, assisted: 17900 },
  'bd-rip': { diy: 9900, assisted: 17900 },
  'bd-plush': { diy: 9900, assisted: 17900 },
  'gp-balloons': { diy: 9900, assisted: 17900 },
  'gp-stork': { diy: 9900, assisted: 17900 },
  'gp-bows': { diy: 9900, assisted: 17900 },
  'gp-tiny': { diy: 9900, assisted: 17900 },
  'ce-pine': { diy: 9900, assisted: 17900 },
  'ce-truck': { diy: 9900, assisted: 17900 },
  'ce-toast': { diy: 9900, assisted: 17900 },
  'ce-holly': { diy: 9900, assisted: 17900 },
  'wd-chateau': { diy: 9900, assisted: 17900 },
  'wd-sage': { diy: 9900, assisted: 17900 },
  'wd-grove': { diy: 9900, assisted: 17900 },
  'wd-linen': { diy: 9900, assisted: 17900 },
  'wd-nur': { diy: 9900, assisted: 17900 },
  'wd-vow': { diy: 9900, assisted: 17900 },
  'wd-sky': { diy: 9900, assisted: 17900 },
  'wd-noir': { diy: 35000, assisted: 45000 }, // temporary, the owner will set the final price
  'wd-noir-lite': { diy: 9900, assisted: 17900 }, // temporary, the owner will set the final price
  'ce-groovy': { diy: 9900, assisted: 17900 },
  'ce-jingle': { diy: 9900, assisted: 17900 },
  'ce-sparkle': { diy: 9900, assisted: 17900 }, // temporary, the owner will set the final price
  'ce-cozy': { diy: 9900, assisted: 17900 }, // temporary, the owner will set the final price
  'ce-ornament': { diy: 9900, assisted: 17900 },
  'ce-bauble': { diy: 9900, assisted: 17900 },
  'bp-blue': { diy: 9900, assisted: 17900 },
  'bp-angel': { diy: 9900, assisted: 17900 },
  'card-mouse': { diy: 9900, assisted: 17900 },
}

export const PRICE_OPTIONS = ['diy', 'assisted']

// Paid add-ons, in whole drams — the list itself (names, what each is,
// where it applies, which are switched on) is src/site/addons.js. The
// server adds these to the design's price (api/_lib/orders.js); the
// browser's total is never trusted. 0 = included in every invitation.
export const ADDON_PRICES = {
  calendar: 0,
  personal_greeting: 3000,
  seating: 4000,
  live_schedule: 3000,
  extra_rsvp_question: 1000,
  wishes: 3000,
  thank_you_page: 2000,
  extra_language: 2000,
  rush: 3000,
  print_adaptation: 5000,
}

const NO_PRICE = { diy: null, assisted: null }

export function pricesFor(designId) {
  return DESIGN_PRICES[designId] || NO_PRICE
}
