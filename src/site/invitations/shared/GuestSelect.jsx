import './guestSelect.css'

// «Քանի՞ հոգով կգաք»-type questions as a dropdown instead of a row of
// number buttons. Each design styles the <select> like its own text inputs
// (`.xx .gsel select` next to its input rule); this only adds the arrow.
// The value is the option's index. Controlled with `index` / `onIndex`;
// without them it is a plain form field (`name`, first option selected).
export default function GuestSelect({ options, index, onIndex, name, id, label, labelledBy }) {
  const controlled = index != null
  return (
    <span className="gsel">
      <select
        id={id} name={name} aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy}
        {...(controlled ? { value: Math.max(0, index), onChange: (e) => onIndex(+e.target.value) } : { defaultValue: 0 })}
      >
        {options.map((o, i) => <option key={i} value={i}>{o}</option>)}
      </select>
    </span>
  )
}
