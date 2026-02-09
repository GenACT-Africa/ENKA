import { useState } from 'react';
import { supabase } from '../lib/supabase';

const ROLE_OPTIONS = [
  {
    value: 'COACH',
    label: 'Coach',
    description: 'Run season execution, contacts, comms, and field delivery.'
  },
  {
    value: 'ADMIN',
    label: 'Admin',
    description: 'Manage clusters, seasons, users, and templates platform-wide.'
  },
  {
    value: 'GOVERNANCE',
    label: 'Governance',
    description: 'Approve key decisions and resolve disputes.'
  }
];

export default function AuthScreen() {
  const [mode, setMode] = useState('signin');
  const [selectedRole, setSelectedRole] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    if (!selectedRole) {
      setLoading(false);
      setMessage('Select your role first.');
      return;
    }

    if (mode === 'signup') {
      const emailRedirectTo = typeof window !== 'undefined' ? `${window.location.origin}/` : undefined;
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: {
            full_name: fullName.trim() || null,
            global_role: selectedRole
          }
        }
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(`Account created as ${selectedRole}. If confirmation is enabled, verify email then sign in.`);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(error.message);
      } else {
        const userId = data?.user?.id || data?.session?.user?.id;
        if (userId) {
          const { data: appUser, error: profileError } = await supabase
            .from('app_users')
            .select('global_role')
            .eq('user_id', userId)
            .maybeSingle();

          if (!profileError && appUser?.global_role && appUser.global_role !== selectedRole) {
            await supabase.auth.signOut();
            setMessage(`This account is registered as ${appUser.global_role}. Select ${appUser.global_role} and sign in again.`);
            setLoading(false);
            return;
          }
        }
      }
    }

    setLoading(false);
  }

  if (!selectedRole) {
    return (
      <div className="auth-shell">
        <div className="auth-glow auth-glow-a" />
        <div className="auth-glow auth-glow-b" />

        <div className="auth-card auth-card-role-select">
          <p className="eyebrow">ENKA</p>
          <h1>Welcome to ENKA</h1>
          <p className="auth-sub">I am a...</p>

          <div className="role-grid" role="radiogroup" aria-label="Role selection">
            {ROLE_OPTIONS.map((role) => (
              <button
                key={role.value}
                type="button"
                className="role-chip"
                onClick={() => {
                  setSelectedRole(role.value);
                  setMode('signin');
                  setMessage('');
                }}
              >
                <strong>{role.label}</strong>
                <span>{role.description}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <div className="auth-glow auth-glow-a" />
      <div className="auth-glow auth-glow-b" />
      <form className="auth-card" onSubmit={onSubmit}>
        <p className="eyebrow">ENKA</p>
        <h1>Cluster Control Tower</h1>
        <div className="selected-role-row">
          <p className="auth-sub">Signing in as: <strong>{selectedRole}</strong></p>
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setSelectedRole('');
              setMode('signin');
              setMessage('');
            }}
          >
            Change role
          </button>
        </div>

        {mode === 'signup' ? (
          <label>
            Full name
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
          </label>
        ) : null}

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>

        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading || !selectedRole}>
          {loading
            ? 'Working...'
            : mode === 'signup'
              ? `Create ${selectedRole || 'selected role'} account`
              : `Sign in as ${selectedRole || 'selected role'}`}
        </button>

        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => {
            setMode(mode === 'signup' ? 'signin' : 'signup');
            setMessage('');
          }}
        >
          {mode === 'signup' ? 'I already have an account' : 'Create a new account'}
        </button>

        {message ? <p className="form-message">{message}</p> : null}
      </form>
    </div>
  );
}
