import { MenuItem } from './Overlays';
import { invUrl, evStatus, myEvents } from '../data/selectors';
import * as actions from '../data/actions';

export function openEventMenu(dash, anchorEl, ev) {
  const copyLink = () => navigator.clipboard?.writeText(`https://${invUrl(ev)}`).then(() => dash.toast('Հղումը պատճենվեց'));
  const del = () => dash.confirm('Ջնջե՞լ միջոցառումը', `«${ev.title}» միջոցառումը և նրա ${ev.guests.length} հյուրի ցուցակը կջնջվեն։`, 'Ջնջել', () => {
    actions.deleteEvent(ev);
    if (dash.eventId === ev.id) {
      const next = myEvents().find(x => evStatus(x) !== 'done') || myEvents()[0];
      dash.setEventId(next?.id ?? null);
    }
    dash.bump();
    dash.toast('Միջոցառումը ջնջվեց');
  });
  dash.openMenu(anchorEl, (
    <>
      <div className="mh">{ev.title}</div>
      <MenuItem label="Գլխավոր" icon="home" onClick={() => { dash.closeMenu(); dash.setEventId(ev.id); dash.go('home'); }} />
      <MenuItem label="Հյուրեր և RSVP" icon="guests" onClick={() => { dash.closeMenu(); dash.setEventId(ev.id); dash.go('guests'); }} />
      <MenuItem label="Մանրամասներ" icon="edit" onClick={() => { dash.closeMenu(); dash.setEventId(ev.id); dash.go('details'); }} />
      <MenuItem label="Պատճենել հղումը" icon="copy" onClick={() => { dash.closeMenu(); copyLink(); }} />
      {evStatus(ev) === 'draft' && <><hr /><MenuItem label="Ջնջել միջոցառումը" icon="trash" danger onClick={() => { dash.closeMenu(); del(); }} /></>}
    </>
  ));
}
