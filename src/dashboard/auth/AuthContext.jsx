import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { EVENTS } from '../data/mockEvents';
import { SETTINGS, resetProfile } from '../data/mockMeta';
import { setSyncOwner, markSaved, rowToEvent, flushPending, schedulePersist } from '../data/sync';
import { unifyEventDates } from '../data/designPrefill';
import { syncReplies } from '../data/replies';
import { LINKS, loadLinks } from '../data/orderLinks';
import { nameLink } from '../data/selectors';
import { authErrorText, MIN_PASSWORD } from './authErrors';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

// A Supabase row → the dashboard's event object: rowToEvent in data/sync.js
// (the merge of two devices' saves builds events the same way).

async function loadEvents(userId) {
  const { data, error } = await supabase.from('events').select('*').eq('owner_id', userId);
  if (error) throw error;
  EVENTS.length = 0;
  (data || []).forEach(row => { const ev = rowToEvent(row); EVENTS.push(ev); markSaved(ev, row.updated_at); });
  // one date for the event and its invitation (designPrefill.js): once, and saved
  EVENTS.forEach(ev => { if (unifyEventDates(ev)) schedulePersist(ev); });
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState(isSupabaseConfigured ? 'loading' : 'unconfigured'); // loading | signed-out | ready | error
  const [error, setError] = useState('');
  // Siloona staff (rows in admin_users, see supabase/payments.sql) also get
  // the Orders page. Purely a UI switch — the data itself is protected by
  // RLS and by the server checking admin_users on every admin action.
  const [isAdmin, setIsAdmin] = useState(false);
  // Came from the «forgot password» email: a new password first (index.jsx).
  const [recovery, setRecovery] = useState(false);

  // Which user's data is currently loaded (or loading). Supabase reports the
  // same session more than once — getSession() plus the INITIAL_SESSION
  // event on load, then TOKEN_REFRESHED every hour — and each reload
  // replaces every object in EVENTS. Pages that already rendered keep the
  // old objects, so the next edit would mutate a stale copy and be lost
  // (and any not-yet-saved change would be discarded). Load once per user.
  const loadedFor = useRef(null);

  const bootstrap = useCallback(async (sess) => {
    if (!sess) { loadedFor.current = null; resetProfile(); setSyncOwner(null); EVENTS.length = 0; setStatus('signed-out'); return; }
    if (loadedFor.current === sess.user.id) return;
    loadedFor.current = sess.user.id;
    try {
      const { data: prof, error: pErr } = await supabase.from('profiles').select('*').eq('id', sess.user.id).maybeSingle();
      if (pErr) throw pErr;
      if (!prof) {
        // The handle_new_user() trigger (see supabase/schema.sql) creates
        // this row synchronously on sign-up; a brief gap can still show up
        // right after signUp() resolves — one retry covers it.
        await new Promise(r => setTimeout(r, 600));
        const retry = await supabase.from('profiles').select('*').eq('id', sess.user.id).maybeSingle();
        if (retry.error || !retry.data) throw retry.error || new Error('Պրոֆիլը դեռ չի ստեղծվել։ Թարմացրեք էջը։');
        applyProfile(retry.data, sess);
      } else {
        applyProfile(prof, sess);
      }
      setSyncOwner(sess.user.id);
      await loadEvents(sess.user.id);
      // which events have a paid order behind them (only those open to guests)
      await loadLinks(sess.user.id);
      // a paid event's link with the names in it (selectors.js nameLink): once, and saved
      EVENTS.forEach(ev => { if (LINKS.get(ev.id)?.live && nameLink(ev)) schedulePersist(ev); });
      // Guests' answers from their invitation links since the last visit.
      await syncReplies();
      // A missing admin_users table (payments.sql not run yet) just means no admins.
      const adm = await supabase.from('admin_users').select('user_id').eq('user_id', sess.user.id).maybeSingle();
      setIsAdmin(!adm.error && !!adm.data);
      setStatus('ready');
    } catch (e) {
      loadedFor.current = null;
      setError(e.message || String(e));
      setStatus('error');
    }
  }, []);

  // The profile's own details; what it lacks (a user made in Supabase's
  // dashboard has none) comes from the sign-in itself: the account's email,
  // and the part of it before «@» as the name.
  function applyProfile(prof, sess) {
    setProfile(prof);
    resetProfile();
    // (profile.mode, couple/org, is kept in the database for old accounts
    // but no longer changes anything: every account is the same kind)
    const bucket = SETTINGS.profile;
    Object.assign(bucket, prof.data);
    const email = sess?.user?.email || '';
    if (!bucket.email) bucket.email = email;
    if (!bucket.name) bucket.name = (bucket.email || email).split('@')[0];
  }

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); bootstrap(data.session); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      if (_event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (_event === 'SIGNED_OUT') { loadedFor.current = null; setProfile(null); resetProfile(); setIsAdmin(false); setSyncOwner(null); EVENTS.length = 0; setStatus('signed-out'); }
      else bootstrap(sess);
    });
    return () => sub.subscription.unsubscribe();
  }, [bootstrap]);

  // A new account only comes with a paid order: order → payment → the
  // order page's link (/dashboard?claim=…&t=…). The server checks the
  // order and makes the account (api/_lib/orderEvents.js signUpWithOrder);
  // then it's an ordinary sign-in, and the order is brought in (claim.js).
  const signUp = async ({ email, password, name, claim }) => {
    if (!claim?.id || !claim?.t) return { error: 'Հաշիվ կարելի է ստեղծել պատվերից հետո՝ պատվերի էջի հղումով։' };
    try {
      const r = await fetch('/api/orders/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'signup', id: claim.id, t: claim.t, email, password, name }),
      });
      const json = await r.json().catch(() => null);
      if (!r.ok) return { error: json?.message || 'Չհաջողվեց ստեղծել հաշիվը։ Փորձեք կրկին։', exists: r.status === 409 };
    } catch {
      return { error: 'Կապի խնդիր։ Ստուգեք ինտերնետը և փորձեք կրկին։' };
    }
    return logIn({ email, password });
  };

  const logIn = async ({ email, password }) => {
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) return { error: authErrorText(err) };
    return {};
  };

  // «Մոռացե՞լ եք գաղտնաբառը»: a link by email, back to /dashboard, where
  // PASSWORD_RECOVERY opens «Նոր գաղտնաբառ». Whether the address has an
  // account is never told.
  const resetPassword = async (email) => {
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/dashboard` });
    if (err && (err.status === 429 || /fetch|network|rate/i.test(err.message || ''))) return { error: authErrorText(err) };
    return {};
  };
  const setNewPassword = async (password) => {
    if (password.length < MIN_PASSWORD) return { error: `Գաղտնաբառը պետք է լինի առնվազն ${MIN_PASSWORD} նիշ։` };
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) return { error: authErrorText(err) };
    setRecovery(false);
    return {};
  };

  // whatever isn't saved yet goes first (data/sync.js)
  const logOut = async () => {
    try { await flushPending(); } catch { /* shown by the «not saved» bar; signing out goes on */ }
    return supabase.auth.signOut();
  };

  const value = { isSupabaseConfigured, session, profile, isAdmin, status, error, signUp, logIn, logOut, recovery, resetPassword, setNewPassword };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
