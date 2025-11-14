// components/SignUpForm.jsx
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function SignUpForm() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [msg,setMsg]=useState(null);
  const [loading,setLoading]=useState(false);

  async function handleSubmit(e){
    e.preventDefault();
    setMsg(null);
    if (password.length < 8) return setMsg('Password must be 8+ chars');

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setMsg(error.message);
    setMsg('Check your email (if confirmation enabled). You can sign in after confirming.');
  }

  async function handleGoogle(){
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: process.env.NEXT_PUBLIC_APP_URL }
    });
    if (error) setMsg(error.message);
  }

  return (
    <form onSubmit={handleSubmit} style={{maxWidth:420}}>
      <h3>Create account</h3>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email" required/>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="password" required/>
      <div style={{fontSize:12}}>Password minimum 8 chars</div>
      {msg && <div style={{color:'red'}}>{msg}</div>}
      <button disabled={loading} type="submit">{loading?'Creating...':'Create account'}</button>
      <hr/>
      <button type="button" onClick={handleGoogle}>Continue with Google</button>
    </form>
  );
}
