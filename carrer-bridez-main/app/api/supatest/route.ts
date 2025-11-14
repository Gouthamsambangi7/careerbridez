// app/api/supatest/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  try {
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const p = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/.well-known/openid-configuration`);
    const configText = await p.text();

    const { data, error } = await supabaseAdmin.from('profiles').select('id').limit(1);
    if (error) return NextResponse.json({ ok: false, error: error.message, config: configText }, { status: 500 });

    return NextResponse.json({ ok: true, sample: data?.[0] ?? null, config: configText });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err.message || err) }, { status: 500 });
  }
}
