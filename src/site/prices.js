// Prices for every design, in whole Armenian drams (AMD).
//
// This is the ONLY place prices are set. It is plain data with no imports
// on purpose: the catalog (designCatalog.js) shows these numbers, and the
// payment server (api/_lib/orders.js) reads the same file to work out what
// an order costs. The amount a browser sends is never trusted.
//
//   diy       the customer edits the invitation themselves in the dashboard
//             — the one price the site shows
//   assisted  «Լրացրեք մեր փոխարեն»: Siloona fills it in for the customer,
//             always the diy price + ASSISTED_EXTRA (an option at checkout)
//
// null = no price set yet. The catalog then says the price is being
// confirmed, and the checkout takes the order as a request with no online
// payment. Never put in a price that hasn't been confirmed.
// «Լրացրեք մեր փոխարեն» costs this much on top of any design's price.
export const ASSISTED_EXTRA = 7000
const priced = (diy) => ({ diy, assisted: diy == null ? null : diy + ASSISTED_EXTRA })

export const DESIGN_PRICES = {
  'wd-beige': priced(9900),
  'wd-green': priced(9900),
  'wd-garden': priced(9900),
  'wd-velvet': priced(9900),
  'wd-line': priced(9900),
  'wd-sketch': priced(9900),
  'wd-calla': priced(9900),
  'wd-wildflower': priced(9900),
  'wd-mono': priced(9900),
  'wd-rouge': priced(9900),
  'wd-cherry': priced(9900),
  'wd-portrait': priced(9900),
  'bd-animals': priced(9900),
  'bd-planet': priced(9900),
  'bd-balloons': priced(9900),
  'bd-stitch': priced(9900),
  'bd-cars': priced(9900),
  'bd-build': priced(9900),
  'bd-castle': priced(9900),
  'bd-dots': priced(9900),
  'bd-teddy': priced(9900),
  'bd-space': priced(9900),
  'bd-tooth': priced(9900),
  'bd-rip': priced(9900),
  'gp-balloons': priced(9900),
  'gp-stork': priced(9900),
  'gp-bows': priced(9900),
  'gp-tiny': priced(9900),
  'ce-pine': priced(9900),
  'ce-truck': priced(9900),
  'ce-toast': priced(9900),
  'ce-holly': priced(9900),
  'wd-sage': priced(9900),
  'wd-vow': priced(9900),
  'wd-sky': priced(9900),
  'wd-noir': priced(35000), // temporary, the owner will set the final price
  'wd-noir-lite': priced(9900), // temporary, the owner will set the final price
  'ce-jingle': priced(9900),
  'ce-sparkle': priced(9900), // temporary, the owner will set the final price
  'ce-cozy': priced(9900), // temporary, the owner will set the final price
  'ce-ornament': priced(9900),
  'ce-bauble': priced(9900),
  'bp-blue': priced(9900),
  'bp-angel': priced(9900),
  'card-mouse': priced(9900),
  'card-seal': priced(9900), // temporary, the owner will set the final price
}

export const PRICE_OPTIONS = ['diy', 'assisted']

// Paid add-ons, in whole drams — the list itself (names, what each is,
// where it applies, which are switched on) is src/site/addons.js. The
// server adds these to the design's price (api/_lib/orders.js); the
// browser's total is never trusted. 0 = included in every invitation.
export const ADDON_PRICES = {
  calendar: 0,
  personal_greeting: 0,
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
