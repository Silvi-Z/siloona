import WdBeigeInvitation from './invitations/wd-beige/WdBeigeInvitation'
import BdAnimalsInvitation from './invitations/bd-animals/BdAnimalsInvitation'
import GpBalloonsInvitation from './invitations/gp-balloons/GpBalloonsInvitation'
import GpStorkInvitation from './invitations/gp-stork/GpStorkInvitation'
import GpBowsInvitation from './invitations/gp-bows/GpBowsInvitation'
import GpTinyInvitation from './invitations/gp-tiny/GpTinyInvitation'
import BpBlueInvitation from './invitations/bp-blue/BpBlueInvitation'
import WdGreenInvitation from './invitations/wd-green/WdGreenInvitation'
import WdGardenInvitation from './invitations/wd-garden/WdGardenInvitation'
import WdMonoInvitation from './invitations/wd-mono/WdMonoInvitation'
import WdRougeInvitation from './invitations/wd-rouge/WdRougeInvitation'
import WdCherryInvitation from './invitations/wd-cherry/WdCherryInvitation'
import WdPortraitInvitation from './invitations/wd-portrait/WdPortraitInvitation'
import WdVelvetInvitation from './invitations/wd-velvet/WdVelvetInvitation'
import WdLineInvitation from './invitations/wd-line/WdLineInvitation'
import WdSketchInvitation from './invitations/wd-sketch/WdSketchInvitation'
import WdCallaInvitation from './invitations/wd-calla/WdCallaInvitation'
import WdChapterInvitation from './invitations/wd-chapter/WdChapterInvitation'
import WdWildflowerInvitation from './invitations/wd-wildflower/WdWildflowerInvitation'
import WdMeadowInvitation from './invitations/wd-meadow/WdMeadowInvitation'
import BdPlanetInvitation from './invitations/bd-planet/BdPlanetInvitation'
import BdBalloonsInvitation from './invitations/bd-balloons/BdBalloonsInvitation'
import BdStitchInvitation from './invitations/bd-stitch/BdStitchInvitation'
import BdTeddyInvitation from './invitations/bd-teddy/BdTeddyInvitation'
import BdSpaceInvitation from './invitations/bd-space/BdSpaceInvitation'
import BdToothInvitation from './invitations/bd-tooth/BdToothInvitation'
import BdRipInvitation from './invitations/bd-rip/BdRipInvitation'
import BdPlushInvitation from './invitations/bd-plush/BdPlushInvitation'
import { PALETTES as BD_PLUSH_PALETTES } from './invitations/bd-plush/lib/palettes'
import BpAngelInvitation from './invitations/bp-angel/BpAngelInvitation'
import BdCarsInvitation from './invitations/bd-cars/BdCarsInvitation'
import BdBuildInvitation from './invitations/bd-build/BdBuildInvitation'
import BdCastleInvitation from './invitations/bd-castle/BdCastleInvitation'
import CeGarlandInvitation from './invitations/ce-garland/CeGarlandInvitation'
import CePineInvitation from './invitations/ce-pine/CePineInvitation'
import BdDotsInvitation from './invitations/bd-dots/BdDotsInvitation'
import CeTruckInvitation from './invitations/ce-truck/CeTruckInvitation'
import CeToastInvitation from './invitations/ce-toast/CeToastInvitation'
import CeHollyInvitation from './invitations/ce-holly/CeHollyInvitation'
import WdChateauInvitation from './invitations/wd-chateau/WdChateauInvitation'
import WdSageInvitation from './invitations/wd-sage/WdSageInvitation'
import WdGroveInvitation from './invitations/wd-grove/WdGroveInvitation'
import WdLinenInvitation from './invitations/wd-linen/WdLinenInvitation'
import WdNurInvitation from './invitations/wd-nur/WdNurInvitation'
import WdVowInvitation from './invitations/wd-vow/WdVowInvitation'
import WdSkyInvitation from './invitations/wd-sky/WdSkyInvitation'
import WdNoirInvitation from './invitations/wd-noir/WdNoirInvitation'
import WdNoirLiteInvitation from './invitations/wd-noir-lite/WdNoirLiteInvitation'
import CeGroovyInvitation from './invitations/ce-groovy/CeGroovyInvitation'
import CeJingleInvitation from './invitations/ce-jingle/CeJingleInvitation'
import CeSparkleInvitation from './invitations/ce-sparkle/CeSparkleInvitation'
import CeCozyInvitation from './invitations/ce-cozy/CeCozyInvitation'
import CeOrnamentInvitation from './invitations/ce-ornament/CeOrnamentInvitation'
import CeBaubleInvitation from './invitations/ce-bauble/CeBaubleInvitation'
import CardMouseInvitation from './invitations/card-mouse/CardMouse'
import { INVITATION_DEFAULTS } from './invitationDefaults'

// Maps a catalog item's preview slug to its invitation component and
// default content. Add an entry here for each new design that gets its
// own full-page preview (plus its defaults in invitationDefaults.js) —
// InvitationPreview.jsx uses `defaultData` to set up that design's
// live-editing context automatically, so every invitation gets edit mode
// without its own editing code.
export const INVITATION_PREVIEWS = {
  'wd-beige': { component: WdBeigeInvitation, title: 'Միքայել & Տաթև', defaultData: INVITATION_DEFAULTS['wd-beige'] },
  'bd-animals': { component: BdAnimalsInvitation, title: 'Նարեի 1 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-animals'] },
  'gp-balloons': { component: GpBalloonsInvitation, title: 'Տղա՞, թե՞ Աղջիկ', defaultData: INVITATION_DEFAULTS['gp-balloons'] },
  'gp-stork': { component: GpStorkInvitation, title: 'Տղա՞, թե՞ աղջի՞կ · արագիլ', defaultData: INVITATION_DEFAULTS['gp-stork'] },
  'gp-bows': { component: GpBowsInvitation, title: 'Տղա՞, թե՞ աղջիկ · ժապավեններ', defaultData: INVITATION_DEFAULTS['gp-bows'] },
  'gp-tiny': { component: GpTinyInvitation, title: 'Տղա՞, թե՞ աղջի՞կ · գուլպիկներ', defaultData: INVITATION_DEFAULTS['gp-tiny'] },
  'bp-blue': { component: BpBlueInvitation, title: 'Սամվելի մկրտությունը', defaultData: INVITATION_DEFAULTS['bp-blue'] },
  'wd-green': { component: WdGreenInvitation, title: 'Նարե և Արամ', defaultData: INVITATION_DEFAULTS['wd-green'] },
  'wd-garden': { component: WdGardenInvitation, title: 'Նարե և Արամ', defaultData: INVITATION_DEFAULTS['wd-garden'] },
  'wd-mono': { component: WdMonoInvitation, title: 'Լիանա & Հայկ', defaultData: INVITATION_DEFAULTS['wd-mono'] },
  'wd-rouge': { component: WdRougeInvitation, title: 'Տիգրան & Անի', defaultData: INVITATION_DEFAULTS['wd-rouge'] },
  'wd-cherry': { component: WdCherryInvitation, title: 'Անի & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-cherry'] },
  'wd-portrait': { component: WdPortraitInvitation, title: 'Լիլիթ & Արման', defaultData: INVITATION_DEFAULTS['wd-portrait'] },
  'wd-velvet': { component: WdVelvetInvitation, title: 'Արման & Լիլիթ', defaultData: INVITATION_DEFAULTS['wd-velvet'] },
  'wd-line': { component: WdLineInvitation, title: 'Էրիկ & Սոնա', defaultData: INVITATION_DEFAULTS['wd-line'] },
  'wd-sketch': { component: WdSketchInvitation, title: 'Գոռ & Մարիամ', defaultData: INVITATION_DEFAULTS['wd-sketch'] },
  'wd-calla': { component: WdCallaInvitation, title: 'Ռուբեն & Էլեն', defaultData: INVITATION_DEFAULTS['wd-calla'] },
  'wd-chapter': { component: WdChapterInvitation, title: 'Արթուր & Վերա', defaultData: INVITATION_DEFAULTS['wd-chapter'] },
  'wd-wildflower': { component: WdWildflowerInvitation, title: 'Էրիկ & Մարի', defaultData: INVITATION_DEFAULTS['wd-wildflower'] },
  'wd-meadow': { component: WdMeadowInvitation, title: 'Արեն & Նանե', defaultData: INVITATION_DEFAULTS['wd-meadow'] },
  'bd-planet': { component: BdPlanetInvitation, title: 'Արսենի 5 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-planet'] },
  'bd-balloons': { component: BdBalloonsInvitation, title: 'Լեոնի 3 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-balloons'] },
  'bd-stitch': { component: BdStitchInvitation, title: 'Սոֆիի 2 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-stitch'] },
  'bd-cars': { component: BdCarsInvitation, title: 'Մարկի 4 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-cars'] },
  'bd-build': { component: BdBuildInvitation, title: 'Հայկի 2 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-build'] },
  'bd-castle': { component: BdCastleInvitation, title: 'Էլենի 4 տարեկանը', defaultData: INVITATION_DEFAULTS['bd-castle'] },
  'ce-garland': { component: CeGarlandInvitation, title: 'Սուրբ Ծննդյան երեկո', defaultData: INVITATION_DEFAULTS['ce-garland'] },
  'bd-teddy': { component: BdTeddyInvitation, title: 'Արամի առաջին տարեդարձը', defaultData: INVITATION_DEFAULTS['bd-teddy'] },
  'bd-space': { component: BdSpaceInvitation, title: 'Լևոնը 4 տարեկան է', defaultData: INVITATION_DEFAULTS['bd-space'] },
  'bd-tooth': { component: BdToothInvitation, title: 'Միլայի առաջին ատամը', defaultData: INVITATION_DEFAULTS['bd-tooth'] },
  'bd-rip': { component: BdRipInvitation, title: 'RIP 29', defaultData: INVITATION_DEFAULTS['bd-rip'] },
  // `palettes`: colours a visitor can pick on the preview page (data.palette)
  'bd-plush': { component: BdPlushInvitation, title: 'Թավշյա ծրար', defaultData: INVITATION_DEFAULTS['bd-plush'], palettes: BD_PLUSH_PALETTES },
  'bp-angel': { component: BpAngelInvitation, title: 'Մարիամի մկրտությունը', defaultData: INVITATION_DEFAULTS['bp-angel'] },
  'bd-dots': { component: BdDotsInvitation, title: 'Սոնայի 6-րդ ծննդյան տոնը', defaultData: INVITATION_DEFAULTS['bd-dots'] },
  'ce-pine': { component: CePineInvitation, title: 'Ամանորյա երեկույթ', defaultData: INVITATION_DEFAULTS['ce-pine'] },
  'wd-sage': { component: WdSageInvitation, title: 'Արթուր & Նատալի', defaultData: INVITATION_DEFAULTS['wd-sage'] },
  'wd-grove': { component: WdGroveInvitation, title: 'Դավիթ & Անի', defaultData: INVITATION_DEFAULTS['wd-grove'] },
  'wd-linen': { component: WdLinenInvitation, title: 'Լևոն & Մարիամ', defaultData: INVITATION_DEFAULTS['wd-linen'] },
  'wd-nur': { component: WdNurInvitation, title: 'Աննա & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-nur'] },
  'wd-vow': { component: WdVowInvitation, title: 'Աննա & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-vow'] },
  'wd-sky': { component: WdSkyInvitation, title: 'Աննա & Դավիթ', defaultData: INVITATION_DEFAULTS['wd-sky'] },
  'wd-chateau': { component: WdChateauInvitation, title: 'Դավիթ & Մարիամ', defaultData: INVITATION_DEFAULTS['wd-chateau'] },
  'wd-noir': { component: WdNoirInvitation, title: 'Ալեն & Միլենա', defaultData: INVITATION_DEFAULTS['wd-noir'] },
  'wd-noir-lite': { component: WdNoirLiteInvitation, title: 'Էդգար & Ալիսա', defaultData: INVITATION_DEFAULTS['wd-noir-lite'] },
  'ce-jingle': { component: CeJingleInvitation, title: 'Զնգոց ու ծիծաղ', defaultData: INVITATION_DEFAULTS['ce-jingle'] },
  'ce-sparkle': { component: CeSparkleInvitation, title: 'Կայծերի երեկո', defaultData: INVITATION_DEFAULTS['ce-sparkle'] },
  'ce-cozy': { component: CeCozyInvitation, title: 'Ձմեռային տոն', defaultData: INVITATION_DEFAULTS['ce-cozy'] },
  'ce-ornament': { component: CeOrnamentInvitation, title: 'Սուրբ Ծննդյան խաղալիքներ', defaultData: INVITATION_DEFAULTS['ce-ornament'] },
  'ce-bauble': { component: CeBaubleInvitation, title: 'Սուրբ Ծննդյան պիտակ', defaultData: INVITATION_DEFAULTS['ce-bauble'] },
  'ce-groovy': { component: CeGroovyInvitation, title: 'Զնգ-զնգ ու պար', defaultData: INVITATION_DEFAULTS['ce-groovy'] },
  'ce-holly': { component: CeHollyInvitation, title: 'Ամանորյա երեկույթ · ընկերություն', defaultData: INVITATION_DEFAULTS['ce-holly'] },
  'ce-toast': { component: CeToastInvitation, title: 'Ձմեռ Պապի կենացը', defaultData: INVITATION_DEFAULTS['ce-toast'] },
  'ce-truck': { component: CeTruckInvitation, title: 'Փոքրիկ ամանորյա երեկույթ', defaultData: INVITATION_DEFAULTS['ce-truck'] },
  // A printed card with an editable preview page (CARD_DESIGNS in designCatalog.js).
  'card-mouse': { component: CardMouseInvitation, title: 'Էրիկի 1 տարեկանը', defaultData: INVITATION_DEFAULTS['card-mouse'] },
}
