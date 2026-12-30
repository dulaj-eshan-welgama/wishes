'use client';
import { useState, type FormEvent } from 'react';
import { api, keyFrom, messageOf, type User } from '@/lib/api';
import { GoogleButton } from './GoogleButton';
import './auth.css';

// Sign in, create an account, or set a new password with a link from the site owner.
export function AuthForm({ first = 'login', reset = '', onDone }: { first?: 'login' | 'signup'; reset?: string; onDone: (user: User) => void }) {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(reset ? 'reset' : first);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [see, setSee] = useState(false);
  const says = {
    login: { title: 'Sign in', go: 'Sign in' },
    signup: { title: 'Create an account', go: 'Create account' },
    reset: { title: 'Choose a new password', go: 'Save password' }
  }[mode];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget), get = (k: string) => String(data.get(k) || '');
    const email = get('email').trim(), password = get('password');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a full email address, like name@gmail.com.');
    if (!password) return setError('Enter your password.');
    if (mode !== 'login' && password.length < 8) return setError('Use at least 8 characters for the password.');
    setBusy(true); setError('');
    try {
      const key = await keyFrom(email, password);
      onDone((await api<{ user: User }>(mode, 'POST', { email, key, name: get('name'), code: reset })).user);
    } catch (err) { setError(messageOf(err)); setBusy(false); }
  }

  return (
    <form className="auth" onSubmit={submit} noValidate>
      <h2>{says.title}</h2>
      {mode !== 'reset' && <GoogleButton onDone={onDone} onError={setError} />}
      {mode === 'signup' && <div className="field"><label htmlFor="auth-name">Your name</label>
        <input type="text" id="auth-name" name="name" maxLength={60} autoComplete="name" /></div>}
      <div className="field"><label htmlFor="auth-email">Email</label>
        <input type="email" id="auth-email" name="email" maxLength={200} autoComplete="email" /></div>
      <div className="field"><label htmlFor="auth-password">{mode === 'reset' ? 'New password' : 'Password'}</label>
        <div className="secret">
          <input type={see ? 'text' : 'password'} id="auth-password" name="password" maxLength={200} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          <button type="button" onClick={() => setSee(!see)} aria-pressed={see}>{see ? 'Hide' : 'Show'}</button>
        </div>
        {mode !== 'login' && <div className="under"><span>At least 8 characters.</span></div>}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'One moment' : says.go}</button>
      {mode === 'login' && <p>New here? <button type="button" className="undo" onClick={() => { setMode('signup'); setError(''); }}>Create an account</button></p>}
      {mode === 'signup' && <p>Have an account? <button type="button" className="undo" onClick={() => { setMode('login'); setError(''); }}>Sign in</button></p>}
    </form>
  );
}
