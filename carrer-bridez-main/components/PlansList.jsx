// components/PlansList.jsx
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function PlansList() {
  const [plans,setPlans]=useState([]);

  useEffect(()=>{ (async ()=>{
    const { data } = await supabase.from('plans').select('*').order('monthly_amount_cents');
    setPlans(data || []);
  })(); }, []);

  return (
    <div>{plans.map(p => (
      <div key={p.id} style={{border:'1px solid #ddd', padding:12, margin:10}}>
        <h4>{p.name} — ${(p.monthly_amount_cents/100).toFixed(2)}/mo</h4>
        <p>{p.description}</p>
        <ul>{(p.features||[]).map((f,i)=><li key={i}>{f}</li>)}</ul>
        <button onClick={()=> window.location.href=`/subscribe?plan=${p.slug}`}>Choose</button>
      </div>
    ))}</div>
  );
}
