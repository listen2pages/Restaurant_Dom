import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const contactBurst = new Map<string, number[]>();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_LOCALES = new Set(['en', 'pl', 'ru']);

function allowContactRequest(ip: string, maxPerWindow = 8): boolean {
  const now = Date.now();
  const windowStart = now - 10 * 60_000;
  const stamps = (contactBurst.get(ip) || []).filter(t => t > windowStart);
  if (stamps.length >= maxPerWindow) {
    contactBurst.set(ip, stamps);
    return false;
  }
  stamps.push(now);
  contactBurst.set(ip, stamps);
  if (contactBurst.size > 4000) {
    contactBurst.clear();
  }
  return true;
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\u0000/g, '').trim().slice(0, maxLen);
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json(
        { error: 'Support service is not configured right now.' },
        { status: 503 },
      );
    }

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'visitor';
    if (!allowContactRequest(ip)) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait a few minutes and try again.' },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    // Silent honeypot check for spam bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

    const submittedEmail = cleanText(body.email, 254).toLowerCase();
    const email = submittedEmail || (user?.email ? user.email.trim().toLowerCase() : '');
    const message = cleanText(body.message, 4000);
    const name = cleanText(body.name, 150) || null;
    const subject = cleanText(body.subject, 160) || null;
    const source = cleanText(body.source, 60) || 'app';
    const rawLocale = cleanText(body.locale, 10).toLowerCase();
    const locale = ALLOWED_LOCALES.has(rawLocale) ? rawLocale : 'en';

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (message.length < 5) {
      return NextResponse.json(
        { error: 'Please write a short message (at least 5 characters).' },
        { status: 400 },
      );
    }

    const { error: insertErr } = await supabase.from('contact').insert({
      user_id: user ? user.id : null,
      email,
      message,
      status: 'pending',
      name,
      subject,
      source,
      locale,
    });

    if (insertErr) {
      return NextResponse.json(
        { error: 'Could not save your message right now. Please try again.' },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Could not send your message. Please try again.' },
      { status: 500 },
    );
  }
}
