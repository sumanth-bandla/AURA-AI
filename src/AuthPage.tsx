import { FormEvent, useState } from 'react';
import { ArrowRight, LoaderCircle, Lock, Mail, Sparkles, User } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Props = {
  onGuestContinue: () => void;
};

export default function AuthPage({ onGuestContinue }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!supabase) {
      setError('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, or continue as guest.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() || email.split('@')[0] },
          },
        });
        if (signUpError) throw signUpError;
        setMessage('Account created! Check your email to confirm your address, or sign in.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'github' | 'facebook') => {
    setError('');
    setMessage('');
    if (!supabase) {
      setError(`Configure Supabase in .env to enable ${provider} login, or continue as guest.`);
      return;
    }
    setBusy(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not sign in with ${provider}.`);
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark">A</span>
          <div>
            <strong>AURA <span className="brand-ai">AI</span></strong>
            <small>Personal Intelligence Workspace</small>
          </div>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'active' : ''}
            onClick={() => { setMode('login'); setError(''); setMessage(''); }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'active' : ''}
            onClick={() => { setMode('register'); setError(''); setMessage(''); }}
          >
            Create account
          </button>
        </div>

        <h1>{mode === 'login' ? 'Welcome back' : 'Create your space'}</h1>
        <p className="auth-subtitle">
          {mode === 'login'
            ? 'Sign in to access your workspace, tasks, and memories.'
            : 'Register with email or connect a social account.'}
        </p>

        {!isSupabaseConfigured && (
          <div className="auth-notice">
            <Sparkles size={15} />
            <span>
              <strong>Supabase setup:</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> to enable live auth.
            </span>
          </div>
        )}

        {error && <div className="auth-alert auth-error">{error}</div>}
        {message && <div className="auth-alert auth-success">{message}</div>}

        <div className="oauth-grid">
          <button type="button" className="oauth-btn" onClick={() => void handleOAuth('google')} disabled={busy}>
            <span className="oauth-icon">G</span> Google
          </button>
          <button type="button" className="oauth-btn" onClick={() => void handleOAuth('github')} disabled={busy}>
            <span className="oauth-icon">GH</span> GitHub
          </button>
          <button type="button" className="oauth-btn" onClick={() => void handleOAuth('facebook')} disabled={busy}>
            <span className="oauth-icon">f</span> Facebook
          </button>
        </div>

        <div className="auth-divider"><span>or continue with email</span></div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="auth-field">
              <span>Full name</span>
              <div>
                <User size={15} />
                <input
                  type="text"
                  placeholder="Sumanth"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </label>
          )}
          <label className="auth-field">
            <span>Email address</span>
            <div>
              <Mail size={15} />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>
          <label className="auth-field">
            <span>Password</span>
            <div>
              <Lock size={15} />
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </label>
          <button type="submit" className="auth-submit" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin" /> : (
              <>
                {mode === 'login' ? 'Sign in' : 'Create account'}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <button type="button" className="auth-guest" onClick={onGuestContinue}>
          Continue as Guest (Local Demo)
        </button>
      </div>
    </div>
  );
}
