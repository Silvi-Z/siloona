import thirtyImg from '../assets/thirty.webp'
import deadImg from '../assets/dead.webp'

// The two characters whose number changes with the age: the new age with
// its knife, and the old age lying on the floor. Their painted numbers
// were erased from the drawings; the design writes the age on them.
export function Killer({ num, className = '' }) {
  return (
    <span className={`fig killer ${className}`}>
      <img src={thirtyImg} alt="" />
      <b aria-hidden="true">{num}</b>
    </span>
  )
}

export function Victim({ num, className = '' }) {
  return (
    <span className={`fig victim ${className}`}>
      <img src={deadImg} alt="" />
      <b aria-hidden="true">{num}</b>
    </span>
  )
}
