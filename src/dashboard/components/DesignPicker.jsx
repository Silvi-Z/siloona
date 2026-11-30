import { useState } from 'react';
import Icon from '../utils/icons';
import EmptyState from './EmptyState';
import StudioHost from './StudioHost';
import DesignCard, { DesignThumb } from '../../site/DesignCard';
import { WEB_DESIGNS, CARD_DESIGNS, CATEGORY_LABELS, findDesign } from '../../site/designCatalog';
import { checkoutHref, paidDesignId } from '../data/orderLinks';

const KIND_LABELS = { web: 'Վեբ հրավիրատոմս', card: 'Քարտային հրավիրատոմս' };
const KIND_TABS = { web: 'Վեբ', card: 'Քարտային' };

function CardPreview({ dash, design }) {
  return (
    <>
      <div className="m-h">
        <div style={{ flex: 1 }}><h3>{design.code}</h3><div className="small muted">{design.type}</div></div>
        <button className="icon-btn sm bare" onClick={dash.closeModal} aria-label="Փակել"><Icon name="close" /></button>
      </div>
      <div className="m-b sil-catalog card-preview"><DesignThumb design={design} /></div>
    </>
  );
}

// «Բոլոր հրավերները». Guests always see the design the event's order paid
// for (api/_lib/guestLinks.js → the order's design_id): it is shown on top
// as «Ձեր հրավերը», to edit. Every other design — of any event type, so a
// birthday can follow a wedding — can be looked at and ordered on the site
// (a new order becomes a new event in this dashboard); nothing here
// changes which design guests get.
export default function DesignPicker({ dash, ev }) {
  const paid = findDesign(paidDesignId(ev));
  const available = (list) => list.filter((d) => d.available !== false && d.id !== paid?.id);
  const all = { web: available(WEB_DESIGNS), card: available(CARD_DESIGNS) };
  const kinds = ['web', 'card'].filter((k) => all[k].length);
  const [kind, setKind] = useState(kinds[0]);
  const [cat, setCat] = useState('all');
  const [studio, setStudio] = useState(null); // { design, editing }

  // the event types' filter, as on the public catalog, only those with designs
  const cats = Object.keys(CATEGORY_LABELS).filter((c) => all[kind]?.some((d) => d.category === c));
  const shown = (all[kind] || []).filter((d) => cat === 'all' || d.category === cat);

  const view = (d) => {
    if (d.previewSlug) setStudio({ design: d, editing: false });
    else dash.openModal(<CardPreview dash={dash} design={d} />, 'narrow');
  };

  return (
    <>
      {paid && (
        <section className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-h"><h3>Ձեր հրավերը</h3><span className="sub">վճարված · հյուրերը տեսնում են այս դիզայնը</span></div>
          <div className="panel-b">
            <div className="catalog-grid sil-catalog design-grid">
              <DesignCard
                design={paid}
                label={KIND_LABELS[paid.kind]}
                className="is-selected"
                badge="✓ Ձեր հրավերը"
                actions={
                  <>
                    <button type="button" className="btn sm" onClick={() => view(paid)}>Դիտել</button>
                    {paid.previewSlug && <button type="button" className="btn sm primary" onClick={() => setStudio({ design: paid, editing: true })}>Խմբագրել</button>}
                  </>
                }
              />
            </div>
          </div>
        </section>
      )}

      <section className="panel design-picker">
        <div className="panel-h">
          <h3>{paid ? 'Այլ դիզայններ' : 'Հրավիրատոմսի դիզայններ'}</h3>
          <span className="sub">պատվիրեք նոր հրավեր՝ ցանկացած միջոցառման համար</span>
        </div>
        <div className="panel-b">
          {kinds.length === 0 ? (
            <EmptyState title="Դիզայններ դեռ չկան" />
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                {kinds.length > 1 && (
                  <div className="seg" role="tablist" aria-label="Հրավիրատոմսի ձևաչափ">
                    {kinds.map((k) => (
                      <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'active' : ''} onClick={() => { setKind(k); setCat('all'); }}>
                        {KIND_TABS[k]} <span className="muted">· {all[k].length}</span>
                      </button>
                    ))}
                  </div>
                )}
                {cats.length > 1 && (
                  <div className="seg" role="tablist" aria-label="Միջոցառման տեսակ" style={{ flex: '0 1 auto', maxWidth: '100%', overflowX: 'auto' }}>
                    {[['all', 'Բոլորը'], ...cats.map((c) => [c, CATEGORY_LABELS[c]])].map(([c, l]) => (
                      <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>{l}</button>
                    ))}
                  </div>
                )}
              </div>
              <div className="catalog-grid sil-catalog design-grid">
                {shown.map((d) => (
                  <DesignCard
                    key={d.id}
                    design={d}
                    label={KIND_LABELS[d.kind]}
                    actions={
                      <>
                        <button type="button" className="btn sm" onClick={() => view(d)}>Դիտել</button>
                        <a className="btn sm primary" href={checkoutHref(d)}>Պատվիրել</a>
                      </>
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <StudioHost dash={dash} ev={ev} studio={studio} onClose={() => setStudio(null)} />
    </>
  );
}
