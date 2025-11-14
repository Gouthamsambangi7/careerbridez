// components/ResumeUpload.jsx
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function ResumeUpload() {
  const [file,setFile]=useState(null), [msg,setMsg]=useState(null), [loading,setLoading]=useState(false);

  async function upload(e){
    e.preventDefault();
    if (!file) return setMsg('Pick a file');
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const path = `${user.id}/${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from('resumes').upload(path, file, { upsert: true });
    setLoading(false);
    if (error) return setMsg(error.message);
    // get a signed URL for display/download
    const { data: urlData } = await supabase.storage.from('resumes').createSignedUrl(path, 60 * 60 * 24 * 7); // 7 days
    // save resume_url to profiles
    await supabase.from('profiles').update({ resume_url: urlData.signedUrl }).eq('id', user.id);
    setMsg('Uploaded!');
  }

  return (
    <form onSubmit={upload}>
      <input type="file" accept=".pdf,.doc,.docx" onChange={e=>setFile(e.target.files[0])} />
      <button type="submit" disabled={loading}>{loading?'Uploading...':'Upload resume'}</button>
      {msg && <div>{msg}</div>}
    </form>
  );
}
