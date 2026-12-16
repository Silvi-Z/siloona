import Icon from '../utils/icons';
import { useDashboard } from '../state/DashboardContext';
import { useAuth } from '../auth/AuthContext';
import { MenuItem } from './Overlays';
import { SETTINGS } from '../data/mockMeta';
import { initials } from '../utils/format';
import { TITLES, SCOPED } from '../navConfig';

// The bar over every page: the menu button (phones), where you are, and
// the profile menu («Կարգավորումներ», «Դուրս գալ»). No search here — the
// guest list has its own — and no notifications bell (there are none).
export default function TopBar() {
  const dash = useDashboard();
  const { logOut } = useAuth();
  const { page, go, ctx, sidebarOpen, setSidebarOpen, openMenu, closeMenu } = dash;
  const ev = ctx();
  const showScoped = !!ev && SCOPED.includes(page);

  const openProfileMenu = (anchorEl) => {
    openMenu(anchorEl, (
      <>
        <div className="mh">{SETTINGS.profile.email}</div>
        <MenuItem label="Կարգավորումներ" icon="account" onClick={() => { closeMenu(); go('account'); }} />
        <hr />
        <MenuItem label="Դուրս գալ" icon="out" onClick={() => { closeMenu(); dash.confirm('Դուրս գա՞լ', 'Կվերադառնաք մուտքի էջ։', 'Դուրս գալ', () => { logOut(); }, false); }} />
      </>
    ));
  };

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Մենյու"><Icon name="menu" /></button>
      <div className="tb-where">
        <div className="crumbs">
          <button onClick={() => go('events')}>Իմ միջոցառումները</button>
          {showScoped && page !== 'home' && <><span>/</span><button onClick={() => go('home')}>{ev.title}</button></>}
        </div>
        <h1 className="page-title">{TITLES[page]}</h1>
      </div>
      <div className="spacer-m" />
      <button className="profile" onClick={e => openProfileMenu(e.currentTarget)} aria-label="Պրոֆիլ">
        <span className="avatar">{initials(SETTINGS.profile.name)}</span>
        <span className="pn"><span>{SETTINGS.profile.name}</span><small>Իմ հաշիվ</small></span>
      </button>
    </header>
  );
}
