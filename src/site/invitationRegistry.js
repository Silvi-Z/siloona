import { lazy } from 'react'
import { PALETTES as BD_PLUSH_PALETTES } from './invitations/bd-plush/lib/palettes'
import { INVITATION_DEFAULTS } from './invitationDefaults'

// Each design is its own file, fetched only when it is shown: a guest's phone
// downloads one invitation, not all of them. Render `component` inside
// <Suspense>.
const design = (load) => lazy(load)

// Maps a catalog item's preview slug to its invitation component and
// default content. Add an entry here for each new design that gets its
// own full-page preview (plus its defaults in invitationDefaults.js) —
// InvitationPreview.jsx uses `defaultData` to set up that design's
// live-editing context automatically, so every invitation gets edit mode
// without its own editing code.
export const INVITATION_PREVIEWS = {
  'wd-beige': { component: design(() => import('./invitations/wd-beige/WdBeigeInvitation')), title: 'Միքայել & Տաթև', defaultData: INVITATION_DEFAULTS['wd-beige'] },
  'bd-animals': { component: design(() => import('./invitations/bd-animals/BdAnimalsInvitation')), title: 'Նարեի 1 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-animals'] },
  'gp-balloons': { component: design(() => import('./invitations/gp-balloons/GpBalloonsInvitation')), title: 'Տղա՞, թե՞ Աղջիկ', defaultData: INVITATION_DEFAULTS['gp-balloons'] },
  'gp-stork': { component: design(() => import('./invitations/gp-stork/GpStorkInvitation')), title: 'Տղա՞, թե՞ աղջի՞կ · արագիլ', defaultData: INVITATION_DEFAULTS['gp-stork'] },
  'gp-bows': { component: design(() => import('./invitations/gp-bows/GpBowsInvitation')), title: 'Տղա՞, թե՞ աղջիկ · ժապավեններ', defaultData: INVITATION_DEFAULTS['gp-bows'] },
  'gp-tiny': { component: design(() => import('./invitations/gp-tiny/GpTinyInvitation')), title: 'Տղա՞, թե՞ աղջի՞կ · գուլպիկներ', defaultData: INVITATION_DEFAULTS['gp-tiny'] },
  'bp-blue': { component: design(() => import('./invitations/bp-blue/BpBlueInvitation')), title: 'Սամվելի մկրտությունը', defaultData: INVITATION_DEFAULTS['bp-blue'] },
  'wd-green': { component: design(() => import('./invitations/wd-green/WdGreenInvitation')), title: 'Նարե և Արամ', defaultData: INVITATION_DEFAULTS['wd-green'] },
  'wd-garden': { component: design(() => import('./invitations/wd-garden/WdGardenInvitation')), title: 'Նարե և Արամ', defaultData: INVITATION_DEFAULTS['wd-garden'] },
  'wd-mono': { component: design(() => import('./invitations/wd-mono/WdMonoInvitation')), title: 'Լիանա & Հայկ', defaultData: INVITATION_DEFAULTS['wd-mono'] },
  'wd-rouge': { component: design(() => import('./invitations/wd-rouge/WdRougeInvitation')), title: 'Տիգրան & Անի', defaultData: INVITATION_DEFAULTS['wd-rouge'] },
  'wd-cherry': { component: design(() => import('./invitations/wd-cherry/WdCherryInvitation')), title: 'Անի & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-cherry'] },
  'wd-portrait': { component: design(() => import('./invitations/wd-portrait/WdPortraitInvitation')), title: 'Լիլիթ & Արման', defaultData: INVITATION_DEFAULTS['wd-portrait'] },
  'wd-velvet': { component: design(() => import('./invitations/wd-velvet/WdVelvetInvitation')), title: 'Արման & Լիլիթ', defaultData: INVITATION_DEFAULTS['wd-velvet'] },
  'wd-line': { component: design(() => import('./invitations/wd-line/WdLineInvitation')), title: 'Էրիկ & Սոնա', defaultData: INVITATION_DEFAULTS['wd-line'] },
  'wd-sketch': { component: design(() => import('./invitations/wd-sketch/WdSketchInvitation')), title: 'Գոռ & Մարիամ', defaultData: INVITATION_DEFAULTS['wd-sketch'] },
  'wd-calla': { component: design(() => import('./invitations/wd-calla/WdCallaInvitation')), title: 'Ռուբեն & Էլեն', defaultData: INVITATION_DEFAULTS['wd-calla'] },
  'wd-chapter': { component: design(() => import('./invitations/wd-chapter/WdChapterInvitation')), title: 'Արթուր & Վերա', defaultData: INVITATION_DEFAULTS['wd-chapter'] },
  'wd-wildflower': { component: design(() => import('./invitations/wd-wildflower/WdWildflowerInvitation')), title: 'Էրիկ & Մարի', defaultData: INVITATION_DEFAULTS['wd-wildflower'] },
  'wd-meadow': { component: design(() => import('./invitations/wd-meadow/WdMeadowInvitation')), title: 'Արեն & Նանե', defaultData: INVITATION_DEFAULTS['wd-meadow'] },
  'bd-planet': { component: design(() => import('./invitations/bd-planet/BdPlanetInvitation')), title: 'Արսենի 5 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-planet'] },
  'bd-balloons': { component: design(() => import('./invitations/bd-balloons/BdBalloonsInvitation')), title: 'Լեոնի 3 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-balloons'] },
  'bd-stitch': { component: design(() => import('./invitations/bd-stitch/BdStitchInvitation')), title: 'Սոֆիի 2 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-stitch'] },
  'bd-cars': { component: design(() => import('./invitations/bd-cars/BdCarsInvitation')), title: 'Մարկի 4 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-cars'] },
  'bd-build': { component: design(() => import('./invitations/bd-build/BdBuildInvitation')), title: 'Հայկի 2 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-build'] },
  'bd-castle': { component: design(() => import('./invitations/bd-castle/BdCastleInvitation')), title: 'Էլենի 4 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-castle'] },
  'ce-garland': { component: design(() => import('./invitations/ce-garland/CeGarlandInvitation')), title: 'Սուրբ Ծննդյան երեկո', defaultData: INVITATION_DEFAULTS['ce-garland'] },
  'bd-teddy': { component: design(() => import('./invitations/bd-teddy/BdTeddyInvitation')), title: 'Արամի առաջին տարեդարձը', defaultData: INVITATION_DEFAULTS['bd-teddy'] },
  'bd-space': { component: design(() => import('./invitations/bd-space/BdSpaceInvitation')), title: 'Լևոնը 4 տարեկան է', defaultData: INVITATION_DEFAULTS['bd-space'] },
  'bd-tooth': { component: design(() => import('./invitations/bd-tooth/BdToothInvitation')), title: 'Միլայի առաջին ատամը', defaultData: INVITATION_DEFAULTS['bd-tooth'] },
  'bd-rip': { component: design(() => import('./invitations/bd-rip/BdRipInvitation')), title: 'RIP 29', defaultData: INVITATION_DEFAULTS['bd-rip'] },
  // `palettes`: colours a visitor can pick on the preview page (data.palette)
  'bd-plush': { component: design(() => import('./invitations/bd-plush/BdPlushInvitation')), title: 'Թավշյա ծրար', defaultData: INVITATION_DEFAULTS['bd-plush'], palettes: BD_PLUSH_PALETTES },
  'bp-angel': { component: design(() => import('./invitations/bp-angel/BpAngelInvitation')), title: 'Մարիամի մկրտությունը', defaultData: INVITATION_DEFAULTS['bp-angel'] },
  'bd-dots': { component: design(() => import('./invitations/bd-dots/BdDotsInvitation')), title: 'Սոնայի 6-րդ ծննդյան տոնը', defaultData: INVITATION_DEFAULTS['bd-dots'] },
  'ce-pine': { component: design(() => import('./invitations/ce-pine/CePineInvitation')), title: 'Ամանորյա երեկույթ', defaultData: INVITATION_DEFAULTS['ce-pine'] },
  'wd-sage': { component: design(() => import('./invitations/wd-sage/WdSageInvitation')), title: 'Արթուր & Նատալի', defaultData: INVITATION_DEFAULTS['wd-sage'] },
  'wd-grove': { component: design(() => import('./invitations/wd-grove/WdGroveInvitation')), title: 'Դավիթ & Անի', defaultData: INVITATION_DEFAULTS['wd-grove'] },
  'wd-linen': { component: design(() => import('./invitations/wd-linen/WdLinenInvitation')), title: 'Լևոն & Մարիամ', defaultData: INVITATION_DEFAULTS['wd-linen'] },
  'wd-nur': { component: design(() => import('./invitations/wd-nur/WdNurInvitation')), title: 'Աննա & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-nur'] },
  'wd-vow': { component: design(() => import('./invitations/wd-vow/WdVowInvitation')), title: 'Աննա & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-vow'] },
  'wd-sky': { component: design(() => import('./invitations/wd-sky/WdSkyInvitation')), title: 'Աննա & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-sky'] },
  'wd-chateau': { component: design(() => import('./invitations/wd-chateau/WdChateauInvitation')), title: 'Դավիթ & Մարիամ', defaultData: INVITATION_DEFAULTS['wd-chateau'] },
  'wd-noir': { component: design(() => import('./invitations/wd-noir/WdNoirInvitation')), title: 'Ալեն & Միլենա', defaultData: INVITATION_DEFAULTS['wd-noir'] },
  'wd-noir-lite': { component: design(() => import('./invitations/wd-noir-lite/WdNoirLiteInvitation')), title: 'Էդգար & Ալիսա', defaultData: INVITATION_DEFAULTS['wd-noir-lite'] },
  'ce-jingle': { component: design(() => import('./invitations/ce-jingle/CeJingleInvitation')), title: 'Զնգոց ու ծիծաղ', defaultData: INVITATION_DEFAULTS['ce-jingle'] },
  'ce-sparkle': { component: design(() => import('./invitations/ce-sparkle/CeSparkleInvitation')), title: 'Կայծերի երեկո', defaultData: INVITATION_DEFAULTS['ce-sparkle'] },
  'ce-cozy': { component: design(() => import('./invitations/ce-cozy/CeCozyInvitation')), title: 'Ձմեռային տոն', defaultData: INVITATION_DEFAULTS['ce-cozy'] },
  'ce-ornament': { component: design(() => import('./invitations/ce-ornament/CeOrnamentInvitation')), title: 'Սուրբ Ծննդյան խաղալիքներ', defaultData: INVITATION_DEFAULTS['ce-ornament'] },
  'ce-bauble': { component: design(() => import('./invitations/ce-bauble/CeBaubleInvitation')), title: 'Սուրբ Ծննդյան պիտակ', defaultData: INVITATION_DEFAULTS['ce-bauble'] },
  'ce-groovy': { component: design(() => import('./invitations/ce-groovy/CeGroovyInvitation')), title: 'Զնգ-զնգ ու պար', defaultData: INVITATION_DEFAULTS['ce-groovy'] },
  'ce-holly': { component: design(() => import('./invitations/ce-holly/CeHollyInvitation')), title: 'Ամանորյա երեկույթ · ընկերություն', defaultData: INVITATION_DEFAULTS['ce-holly'] },
  'ce-toast': { component: design(() => import('./invitations/ce-toast/CeToastInvitation')), title: 'Ձմեռ Պապի կենացը', defaultData: INVITATION_DEFAULTS['ce-toast'] },
  'ce-truck': { component: design(() => import('./invitations/ce-truck/CeTruckInvitation')), title: 'Փոքրիկ ամանորյա երեկույթ', defaultData: INVITATION_DEFAULTS['ce-truck'] },
  // A printed card with an editable preview page (CARD_DESIGNS in designCatalog.js).
  'card-mouse': { component: design(() => import('./invitations/card-mouse/CardMouse')), title: 'Էրիկի 1 տարեկանը', defaultData: INVITATION_DEFAULTS['card-mouse'] },
}
