'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(undefined);
  const [signingUp, setSigningUp] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  async function loadProfile() {
    const { data, error } = await supabase.from('profiles')
      .select('full_name, role, companies(name)').eq('id', userId).maybeSingle();
    if (error) setMessage(error.message);
    else setProfile(data);
  }
  useEffect(() => {
    setProfile(undefined);
    if (userId) loadProfile();
  }, [userId]);

  async function submit(e, action) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    await action(Object.fromEntries(new FormData(e.target)));
    setBusy(false);
  }

  async function authenticate({ email, password }) {
    const { data, error } = signingUp
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else if (signingUp && !data.session) setMessage('Check your email to confirm your account.');
  }

  async function createCompany({ company, owner }) {
    const { error } = await supabase.rpc('create_company', { company_name: company, owner_name: owner });
    if (error) setMessage(error.message);
    else await loadProfile();
  }

  const signOut = <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>;

  if (session === undefined || (session && profile === undefined))
    return <main><p>{message || 'Loading…'}</p>{session && signOut}</main>;

  if (!session) return (
    <main>
      <h1>Homefix</h1>
      <form onSubmit={(e) => submit(e, authenticate)}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={8} required />
        <button disabled={busy}>{signingUp ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="link" onClick={() => { setSigningUp(!signingUp); setMessage(''); }}>
        {signingUp ? 'I already have an account' : 'New here? Create an account'}
      </button>
      <p role="status">{message}</p>
    </main>
  );

  if (!profile) return (
    <main>
      <h1>Set up your business</h1>
      <form onSubmit={(e) => submit(e, createCompany)}>
        <input name="company" placeholder="Business name" required />
        <input name="owner" placeholder="Your name" required />
        <button disabled={busy}>Continue</button>
      </form>
      <p role="status">{message}</p>
      {signOut}
    </main>
  );

  return (
    <main>
      <h1>{profile.companies.name}</h1>
      <p>Signed in as {profile.full_name} ({profile.role}).</p>
      <p>Clients and jobs are coming next.</p>
      {signOut}
    </main>
  );
}
