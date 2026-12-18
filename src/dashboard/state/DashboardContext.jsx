import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { EV, myEvents, nameLink } from '../data/selectors';
import { LINKS } from '../data/orderLinks';
import { schedulePersist } from '../data/sync';
import { syncReplies } from '../data/replies';
import { PAGE_ALIASES } from '../navConfig';
import Icon from '../utils/icons';
import { TODAY } from '../utils/format';

const initialUi = () => ({
  g: { q: '', rsvp: 'all', group: 'all', att: 'all', channel: 'all', side: 'all', view: 'table', by: 'group', sort: 'name', dir: 1, page: 1, per: 50, sel: new Set(), open: {} },
  r: { q: '', tab: 'pending', page: 1 },
  ev: { q: '', tab: 'upcoming', type: 'all', view: 'list' },
  cal: { view: 'cal', month: new Date(TODAY.getFullYear(), TODAY.getMonth(), 1), mini: new Date(TODAY.getFullYear(), TODAY.getMonth(), 1) },
  set: { tab: 'profile' },
  ed: { open: null }, // the invitation editor's section to open (InvitationEditor)
});

const DashboardCtx = createContext(null);
export const useDashboard = () => useContext(DashboardCtx);

export function DashboardProvider({ children }) {
  const [rev, setRev] = useState(0);

  const [page, setPage] = useState('home');
  // The current event: the next one coming up (else the latest). An account
  // with no events yet has none — ctx() is then undefined and the Shell
  // shows its «no invitations yet» page instead of the event pages.
  // EVENTS is fully loaded before this provider mounts (see AuthGate).
  const [eventId, setEventIdState] = useState(() => {
    const evs = myEvents().sort((a, b) => a.date - b.date);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    return (evs.find(e => e.date >= now) || evs[evs.length - 1])?.id ?? null;
  });
  const uiRef = useRef(initialUi());

  // Every mutation already ends in bump() — piggyback the debounced
  // Supabase save on the same signal instead of touching every action.
  const bump = useCallback(() => {
    setRev(r => r + 1);
    const ev = EV(eventId);
    // a paid event gets its link with the names as soon as they're filled in
    if (ev && LINKS.get(ev.id)?.live) nameLink(ev);
    schedulePersist(ev);
  }, [eventId]);

  const resetGuestUi = useCallback(() => {
    Object.assign(uiRef.current.g, { q: '', rsvp: 'all', group: 'all', att: 'all', channel: 'all', side: 'all', page: 1, open: {} });
    uiRef.current.g.sel.clear();
    uiRef.current.r.page = 1; uiRef.current.r.q = '';
  }, []);

  const setPath = useCallback((path, v) => {
    const [ns, k] = path.split('.');
    const cur = uiRef.current[ns][k];
    uiRef.current[ns][k] = typeof cur === 'number' ? +v : v;
    if ('page' in uiRef.current[ns] && k !== 'page') uiRef.current[ns].page = 1;
    bump();
  }, [bump]);
  const patchUi = useCallback((ns, patch) => { Object.assign(uiRef.current[ns], patch); bump(); }, [bump]);

  // Another page: the side menu, a drawer and a dialog close; each page is
  // its own history entry, so the phone's Back returns to the previous one
  // (`replace` only for the first page shown).
  const go = useCallback((to, { replace = false } = {}) => {
    const p = PAGE_ALIASES[to] || to;
    setPage(p);
    setSidebarOpen(false); setDrawer(null); setModal(null); setMenu(null);
    try { if (location.hash !== '#' + p) history[replace ? 'replaceState' : 'pushState'](null, '', '#' + p); } catch { /* no-op */ }
    window.scrollTo(0, 0);
  }, []);
  const setEventId = useCallback((id) => { setEventIdState(prev => { if (prev === id) return prev; resetGuestUi(); return id; }); }, [resetGuestUi]);

  const ctx = useCallback(() => (eventId ? EV(eventId) : undefined), [eventId]);

  // New answers from guests' links while the dashboard is open: check every
  // minute (and when the tab comes back into view) and redraw if any came.
  useEffect(() => {
    const pull = () => { if (document.visibilityState !== 'hidden') syncReplies().then(n => { if (n) setRev(r => r + 1); }); };
    const t = setInterval(pull, 60000);
    document.addEventListener('visibilitychange', pull);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', pull); };
  }, []);

  /* Overlays */
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [drawer, setDrawer] = useState(null);
  const [menu, setMenu] = useState(null);

  // Back / a changed address: that page, with every overlay closed. Back
  // while a dialog or drawer is open only closes it (the page stays).
  const pageRef = useRef(page);
  pageRef.current = page;
  const overlayOpen = useRef(false);
  overlayOpen.current = !!(modal || drawer);
  useEffect(() => {
    const closeAll = () => { setSidebarOpen(false); setDrawer(null); setModal(null); setMenu(null); };
    const onBack = () => {
      if (!overlayOpen.current) return;
      closeAll();
      try { history.pushState(null, '', '#' + pageRef.current); } catch { /* no-op */ }
    };
    const onHash = () => { const h = location.hash.slice(1); closeAll(); if (h) setPage(PAGE_ALIASES[h] || h); };
    window.addEventListener('popstate', onBack);
    window.addEventListener('hashchange', onHash);
    return () => { window.removeEventListener('popstate', onBack); window.removeEventListener('hashchange', onHash); };
  }, []);
  const [toasts, setToasts] = useState([]);

  const openModal = useCallback((content, size = '') => { setMenu(null); setModal({ content, size }); }, []);
  const closeModal = useCallback(() => setModal(null), []);
  const openDrawer = useCallback((content) => { setMenu(null); setDrawer(content); }, []);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  const openMenu = useCallback((anchorEl, content, cls = '') => {
    setMenu(prev => (prev && prev.anchorEl === anchorEl) ? null : { anchorEl, content, cls });
  }, []);
  const closeMenu = useCallback(() => setMenu(null), []);
  const closeOverlays = useCallback(() => { setDrawer(null); setSidebarOpen(false); }, []);

  const toastSeq = useRef(0);
  const toast = useCallback((msg, undo) => {
    const id = ++toastSeq.current;
    setToasts(t => [...t, { id, msg, undo }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), undo ? 5200 : 2800);
  }, []);
  const dismissToast = useCallback((id, runUndo) => {
    setToasts(t => { const found = t.find(x => x.id === id); if (runUndo && found?.undo) found.undo(); return t.filter(x => x.id !== id); });
  }, []);
  const confirm = useCallback((title, text, okLabel, onOk, danger = true) => {
    const body = (
      <>
        <div className="m-h">
          <div style={{ flex: 1 }}><h3>{title}</h3></div>
          <button className="icon-btn sm bare" onClick={closeModal} aria-label="Փակել"><Icon name="close" /></button>
        </div>
        <div className="m-b"><p style={{ margin: 0, color: 'var(--ink-2)' }}>{text}</p></div>
        <div className="m-f">
          <button className="btn ghost" onClick={closeModal}>Չեղարկել</button>
          <button className={`btn ${danger ? 'danger' : 'primary'}`} onClick={() => { closeModal(); onOk(); }}>{okLabel}</button>
        </div>
      </>
    );
    openModal(body, 'narrow');
  }, [openModal, closeModal]);

  const value = {
    rev, bump,
    page, go, setPage,
    eventId, setEventId,
    ctx,
    ui: uiRef.current, setPath, patchUi, resetGuestUi,
    sidebarOpen, setSidebarOpen, closeOverlays,
    modal, openModal, closeModal,
    drawer, openDrawer, closeDrawer,
    menu, openMenu, closeMenu,
    toasts, toast, dismissToast,
    confirm,
  };
  return <DashboardCtx.Provider value={value}>{children}</DashboardCtx.Provider>;
}
