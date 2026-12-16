import { useEffect, useRef, useState } from 'react';
import './dashboard.css';
import { DashboardProvider, useDashboard } from './state/DashboardContext';
import { AuthProvider, useAuth } from './auth/AuthContext';
import AuthScreen, { NewPasswordScreen } from './auth/AuthScreen';
import SetupScreen from './auth/SetupScreen';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import EmptyState from './components/EmptyState';
import { ModalHost, DrawerHost, MenuHost, ToastHost } from './components/Overlays';
import { PAGES } from './pages';
import { SCOPED } from './navConfig';
import { CUSTOMER_DASHBOARD } from '../site/features';
import { claimOrder, dropClaim, pendingClaim, stashClaimFromUrl } from './data/claim';
import { onSyncChange, onSyncStatus, retryNow } from './data/sync';
import { supabase } from '../lib/supabaseClient';

// Came from the order page (/dashboard?claim=…): once signed in, the paid
// order is brought into this account as an event of its own (data/claim.js)
// and that event's invitation page opens.
function useOrderClaim(dash) {
  const ran = useRef(false);
  useEffect(() => {
    const c = pendingClaim();
    if (!c || ran.current) return;
    ran.current = true;
    claimOrder(c)
      .then((r) => {
        dropClaim();
        dash.setEventId(r.eventId);
        dash.bump();
        dash.go('invitation');
        dash.toast(r.already ? `Պատվեր №${r.orderNumber}-ն արդեն Ձեր վահանակում է` : `Պատվեր №${r.orderNumber}-ն ավելացվեց Ձեր վահանակ`);
      })
      .catch((e) => { if (e.final) dropClaim(); dash.toast(e.message); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Shell() {
  const dash = useDashboard();
  const { isAdmin } = useAuth();
  const { page, go, ctx, sidebarOpen, setSidebarOpen, drawer, closeDrawer } = dash;
  const def = PAGES[page] && (!PAGES[page].admin || isAdmin) ? PAGES[page] : PAGES.home;
  const Page = def.component;
  const ev = ctx();
  // No event yet (no order brought in): the event pages have nothing to
  // show, so they make way for the «no invitations yet» page.
  const noEvent = !ev && SCOPED.includes(PAGES[page] ? page : 'home');
  useOrderClaim(dash);
  // another device's changes merged into an event (data/sync.js): redraw
  const { bump } = dash;
  useEffect(() => onSyncChange(() => bump()), [bump]);

  useEffect(() => {
    const initial = location.hash.slice(1);
    go(PAGES[initial] ? initial : 'home', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') { if (dash.modal) dash.closeModal(); else if (dash.menu) dash.closeMenu(); else closeDrawer(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dash.modal, dash.menu, dash, closeDrawer]);

  const scrimOn = sidebarOpen || !!drawer;

  return (
    <div className="siloona-dashboard">
      <div className="app">
        <Sidebar />
        <div className="main">
          <TopBar />
          <SaveBar />
          <main className="view" key={page + (SCOPED.includes(page) ? dash.eventId : '') + ':' + ev?.type}>
            {noEvent ? <NoEvents /> : <Page />}
          </main>
        </div>
      </div>
      <div className={`scrim ${scrimOn ? 'on' : ''}`} onClick={() => { setSidebarOpen(false); closeDrawer(); }} />
      <DrawerHost />
      <ModalHost />
      <MenuHost />
      <ToastHost />
    </div>
  );
}

// Changes not saved yet (data/sync.js): a bar that stays until they are.
function SaveBar() {
  const [state, setState] = useState('ok');
  const { logOut } = useAuth();
  useEffect(() => onSyncStatus(setState), []);
  if (state === 'ok') return null;
  // the sign-in expired: a fresh one first (else, to the sign-in screen)
  const signInAgain = async () => {
    const { error } = await supabase.auth.refreshSession();
    if (error) logOut(); else retryNow();
  };
  return (
    <div className="banner" role="alert" style={{ margin: '16px 24px 0' }}>
      <div>{state === 'auth' ? 'Փոփոխությունները դեռ չեն պահպանվել։ Մուտք գործեք նորից։' : 'Փոփոխությունները դեռ չեն պահպանվել։ Ստուգեք ինտերնետը։'}</div>
      <div className="spacer" />
      {state === 'auth'
        ? <button type="button" className="btn sm primary" onClick={signInAgain}>Մուտք գործեք նորից</button>
        : <button type="button" className="btn sm primary" onClick={() => retryNow()}>Փորձել կրկին</button>}
    </div>
  );
}

// An account with no invitation in it yet.
function NoEvents() {
  return (
    <EmptyState
      title="Դեռ հրավեր չունեք"
      sub={<p className="muted" style={{ margin: '6px 0 0' }}>Ընտրեք դիզայն կայքում և պատվիրեք այն։ Վճարելուց հետո պատվերի էջում սեղմեք «Բացել վահանակը», և հրավերը կհայտնվի այստեղ։</p>}
    >
      <a className="btn primary" href="/invitations">+ Նոր հրավեր</a>
    </EmptyState>
  );
}

// While the customer dashboard is off (site/features.js): Siloona staff get
// the Orders page alone, and any other signed-in account gets nothing.
export function StaffOrders() {
  const { sidebarOpen, setSidebarOpen, drawer, closeDrawer } = useDashboard();
  const { logOut } = useAuth();
  const Orders = PAGES.orders.component;
  return (
    <div className="siloona-dashboard">
      <main className="view">
        <button type="button" className="link" style={{ padding: 0, marginBottom: 16 }} onClick={logOut}>Դուրս գալ</button>
        <Orders />
      </main>
      <div className={`scrim ${sidebarOpen || drawer ? 'on' : ''}`} onClick={() => { setSidebarOpen(false); closeDrawer(); }} />
      <DrawerHost />
      <ModalHost />
      <MenuHost />
      <ToastHost />
    </div>
  );
}

function NoAccess() {
  const { logOut } = useAuth();
  return (
    <div className="siloona-dashboard">
      <div className="auth-screen">
        <div className="auth-card">
          <p className="eyebrow">Siloona</p>
          <h1>Մուտքն արգելված է</h1>
          <button type="button" className="btn primary full" onClick={logOut}>Դուրս գալ</button>
        </div>
      </div>
    </div>
  );
}

function AuthGate() {
  const { isSupabaseConfigured, status, error, isAdmin, recovery, session } = useAuth();

  if (!isSupabaseConfigured) return <SetupScreen />;
  // from the «forgot password» email: a new password before anything else
  if (recovery && session) return <NewPasswordScreen />;
  if (status === 'loading') return <div className="siloona-dashboard"><div className="auth-screen"><p className="muted">Բեռնվում է…</p></div></div>;
  if (status === 'error') return <div className="siloona-dashboard"><div className="auth-screen"><div className="auth-card"><h1>Սխալ</h1><p className="muted">{error}</p></div></div></div>;
  if (status === 'signed-out') return <AuthScreen />;
  if (!CUSTOMER_DASHBOARD && !isAdmin) return <NoAccess />;

  // Siloona staff get the admin panel (Orders) alone — never the customer's
  // own dashboard (choosing an event, designs, «Իմ հրավերը»).
  return (
    <DashboardProvider>
      {CUSTOMER_DASHBOARD && !isAdmin ? <Shell /> : <StaffOrders />}
    </DashboardProvider>
  );
}

export default function Dashboard() {
  // ?claim=… is read once, before anything else, and kept on this device
  useState(() => { stashClaimFromUrl(); return null; });
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
