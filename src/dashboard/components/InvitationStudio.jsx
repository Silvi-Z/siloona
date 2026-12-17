import { Suspense, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { INVITATION_PREVIEWS } from '../../site/invitationRegistry';
import { InvitationContentProvider } from '../../site/invitations/shared/EditableContext';
import { diffData } from '../../site/invitations/shared/pathUtils';
import EditBar from '../../site/invitations/shared/EditBar';
import { floatingBtnStyle, floatingTopLeft } from '../../site/invitations/shared/chromeStyles';
import { eventDesignContent } from '../data/designPrefill';
import * as actions from '../data/actions';
import { checkoutHref, paidDesignId } from '../data/orderLinks';

const selectedStyle = { ...floatingBtnStyle, background: 'rgba(74,6,17,.85)', cursor: 'default' };

// Full-page view/edit of one invitation design for one event — the
// dashboard host for the exact same editing stack the public
// /invitations/preview/:slug page uses (InvitationContentProvider +
// Editable + EditBar + the design's own component). Only the host
// differs: edits are written to this event's own record (ev.inv.
// designContent[slug]) and saved through the dashboard's usual bump() →
// Supabase sync, instead of the browser's localStorage.
//
// Rendered into <body>, outside .siloona-dashboard, so dashboard CSS can
// never leak into the invitation — and in normal document flow (the
// dashboard is hidden meanwhile, not unmounted) because every design's
// motion/reveal code is written against real window scroll.
export default function InvitationStudio({ dash, ev, design, initialEditing, onClose }) {
  const slug = design.previewSlug;
  const entry = INVITATION_PREVIEWS[slug];
  const [editing, setEditing] = useState(initialEditing);
  // The paid design is the guests' invitation; any other is only looked at
  // here, and ordered on the site (a new order → a new event).
  const paid = paidDesignId(ev) === design.id;
  const own = paid || ev.inv.design === design.id;

  // Base = the design's demo content, overlaid with this event's real
  // details. Computed once per opening; saved edits are diffed against it.
  const { base, saved } = useMemo(() => eventDesignContent(slug, ev), []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const y = window.scrollY;
    document.body.classList.add('inv-studio-open');
    window.scrollTo(0, 0);
    return () => {
      document.body.classList.remove('inv-studio-open');
      window.scrollTo(0, y);
    };
  }, []);

  // Escape is already the dashboard's "close the top overlay" key.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !editing) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [editing, onClose]);

  const onSave = (next) => { actions.saveDesignContent(ev, slug, diffData(base, next)); dash.bump(); };
  const onReset = () => { actions.saveDesignContent(ev, slug, undefined); dash.bump(); };

  const Invitation = entry.component;
  return createPortal(
    <div className="inv-studio">
      <InvitationContentProvider
        defaultData={base}
        saved={saved}
        onSave={onSave}
        onReset={onReset}
        editing={editing}
        setEditing={setEditing}
      >
        <div style={{ ...floatingTopLeft, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
          <button type="button" style={floatingBtnStyle} onClick={onClose} aria-label="Վերադառնալ վահանակ">← Վահանակ</button>
          {paid
            ? <span style={selectedStyle}>✓ Ձեր հրավերը</span>
            : <a style={{ ...floatingBtnStyle, textDecoration: 'none' }} href={checkoutHref(design)}>Պատվիրել</a>}
        </div>
        {own && <EditBar />}
        <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><Invitation /></Suspense>
      </InvitationContentProvider>
    </div>,
    document.body,
  );
}
