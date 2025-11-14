// components/SignInForm.jsx
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg(null);
    
    if (!email || !password) {
      return setMsg('Please enter both email and password');
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    
    if (error) {
      console.error('Login error:', error);
      return setMsg(error.message);
    }
    
    if (data?.user) {
      setMsg('Login successful! Redirecting...');
      // Redirect to dashboard or home page
      window.location.href = '/dashboard';
    }
  }

  async function handleGoogle() {
    setMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: process.env.NEXT_PUBLIC_APP_URL || window.location.origin
      }
    });
    if (error) {
      console.error('Google login error:', error);
      setMsg(error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 420 }}>
      <h3>Sign In</h3>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="password"
        required
      />
      {msg && <div style={{ color: msg.includes('successful') ? 'green' : 'red' }}>{msg}</div>}
      <button disabled={loading} type="submit">
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
      <hr />
      <button type="button" onClick={handleGoogle}>
        Continue with Google
      </button>
    </form>
  );
}
