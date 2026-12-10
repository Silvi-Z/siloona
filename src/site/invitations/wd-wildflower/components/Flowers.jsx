import bloom from '../assets/bloom.webp'
import bells from '../assets/bells.webp'
import sprig from '../assets/sprig.webp'
import bud from '../assets/bud.webp'
import hang from '../assets/hang.webp'
import leaves from '../assets/leaves.webp'
import stem from '../assets/stem.webp'

// The hand-painted wild flowers (transparent cut-outs). Each one is placed
// and turned by its CSS class (see "flowers" in wd-wildflower.css): the
// outer span sets position and rotation, the image inside sways a little
// around the point where the stem leaves the page. The cut ends of the
// stems fade out (by `data-art`), so no flower ends in a hard edge.
const ART = { bloom, bells, sprig, bud, hang, leaves, stem }

export function Fl({ art, className = '', i = 0 }) {
  return (
    <span className={`fl ${className}`} data-art={art} style={{ '--d': i }} aria-hidden="true">
      <img src={ART[art]} alt="" loading="lazy" decoding="async" draggable="false" />
    </span>
  )
}

// The cover's frame, as on the reference card: flowers hanging from the
// top edge, one reaching in from each side, flowers growing up from the
// bottom edge. Kept clear of the text in the middle.
export function CoverFlowers() {
  return (
    <div className="flowers" aria-hidden="true">
      <Fl art="stem" className="c-stem" i={0} />
      <Fl art="leaves" className="c-leaves" i={1} />
      <Fl art="hang" className="c-hang" i={2} />
      <Fl art="bud" className="c-bud" i={3} />
      <Fl art="leaves" className="c-leaves2" i={4} />
      <Fl art="hang" className="c-hang-r" i={11} />
      <Fl art="bloom" className="c-side-l" i={5} />
      <Fl art="sprig" className="c-side-r" i={6} />
      <Fl art="leaves" className="c-leaves-l" i={12} />
      <Fl art="sprig" className="c-sprig-b" i={7} />
      <Fl art="bud" className="c-bud-b" i={8} />
      <Fl art="bloom" className="c-bloom-b" i={9} />
      <Fl art="bells" className="c-bells-b" i={10} />
    </div>
  )
}

// The closing's frame: a lighter echo of the cover's bottom edge.
export function EndFlowers() {
  return (
    <div className="flowers" aria-hidden="true">
      <Fl art="sprig" className="e-sprig" i={0} />
      <Fl art="bloom" className="e-bloom" i={1} />
      <Fl art="bud" className="e-bud" i={2} />
      <Fl art="bells" className="e-bells" i={3} />
    </div>
  )
}
