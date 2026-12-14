import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { createAdminClient } from '@/lib/supabase/admin';

function isValidTelegramPayload(payload: Record<string, unknown>, botToken: string) {
  const hash = payload.hash;
  const authDate = Number(payload.auth_date);
  if (typeof hash !== 'string' || !Number.isFinite(authDate) || Math.abs(Date.now() / 1000 - authDate) > 300) return false;
  const checkString = Object.keys(payload).filter((key) => key !== 'hash').sort().map((key) => `${key}=${String(payload[key])}`).join('\n');
  const secret = createHash('sha256').update(botToken).digest();
  const expected = createHmac('sha256', secret).update(checkString).digest();
  const actual = Buffer.from(hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function POST(request: NextRequest) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!botToken || !url || !publishableKey) return NextResponse.json({ error: 'Telegram login is not configured yet.' }, { status: 503 });
  const form = await request.formData();
  const payload: Record<string, unknown> = {};
  for (const [key, value] of form.entries()) if (typeof value === 'string') payload[key] = value;
  if (!isValidTelegramPayload(payload, botToken)) return NextResponse.json({ error: 'Telegram verification failed. Try again.' }, { status: 401 });
  const telegramId = String(payload.id ?? '');
  if (!/^\d{3,20}$/.test(telegramId)) return NextResponse.json({ error: 'Invalid Telegram account.' }, { status: 400 });

  const email = `tg_${telegramId}@telegram.rootxmod.in`;
  const admin = createAdminClient();
  let { data: created, error: createError } = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { telegram_id: telegramId, display_name: [payload.first_name, payload.last_name].filter(Boolean).join(' '), username: payload.username ?? null } });
  let userId = created.user?.id;
  if (createError) {
    const { data: existing } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    userId = existing.users.find((user) => user.email === email)?.id;
    if (!userId) return NextResponse.json({ error: 'Could not create the Telegram account.' }, { status: 500 });
    await admin.auth.admin.updateUserById(userId, { user_metadata: { telegram_id: telegramId, display_name: [payload.first_name, payload.last_name].filter(Boolean).join(' '), username: payload.username ?? null } });
  }
  if (!userId) return NextResponse.json({ error: 'Could not create the Telegram account.' }, { status: 500 });
  const isOwner = process.env.ROOTXMOD_ADMIN_TELEGRAM_ID === telegramId;
  if (isOwner) await admin.from('profiles').upsert({ id: userId, telegram_id: telegramId, role: 'owner', display_name: [payload.first_name, payload.last_name].filter(Boolean).join(' ') || payload.username || 'ROOTXMOD Owner' }, { onConflict: 'id' });
  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
  const tokenHash = link?.properties?.hashed_token;
  if (linkError || !tokenHash) return NextResponse.json({ error: 'Could not create a secure session.' }, { status: 500 });
  const response = NextResponse.redirect(new URL('/my-space', request.url));
  const supabase = createServerClient(url, publishableKey, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll(items) { items.forEach(({ name, value, options }) => response.cookies.set(name, value, { ...options, httpOnly: true, secure: request.nextUrl.protocol === 'https:', sameSite: 'lax', path: '/' })); },
  } });
  const { error: verifyError } = await supabase.auth.verifyOtp({ type: 'magiclink', token_hash: tokenHash, email });
  if (verifyError) return NextResponse.json({ error: 'Telegram verified, but session setup failed.' }, { status: 500 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
