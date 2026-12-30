import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@/utils/supabase/server';
import { isSubscriber } from '@/utils/supabase/subscription';
import { allowBurst } from '@/utils/ai-quota';
import {
  acquireDesignLock,
  claimDesignQuota,
  FREE_DESIGN_LIMIT,
  getDesignQuotaStatus,
  refundDesignQuota,
  releaseDesignLock,
  SUBSCRIBER_DAILY_DESIGN_LIMIT,
} from '@/utils/tools/design-quota';

export const runtime = 'nodejs';
export const maxDuration = 120;

const ALLOWED_RATIOS = new Set(['16:9', '4:3', '1:1'] as const);
type AspectRatio = '16:9' | '4:3' | '1:1';

const DEFAULT_IMAGE_MODEL = 'gemini-nano-banana-3';

function extractImageFromInteraction(interaction: unknown): { data: string; mimeType: string } | null {
  if (!interaction || typeof interaction !== 'object') return null;
  const obj = interaction as {
    output_image?: { data?: string; mime_type?: string } | null;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string; mime_type?: string }>;
    }>;
  };

  if (obj.output_image?.data) {
    return {
      data: obj.output_image.data,
      mimeType: obj.output_image.mime_type || 'image/png',
    };
  }

  for (const step of obj.steps ?? []) {
    if (step.type !== 'model_output') continue;
    for (const item of step.content ?? []) {
      if (item.type === 'image' && item.data) {
        return {
          data: item.data,
          mimeType: item.mime_type || 'image/png',
        };
      }
    }
  }

  return null;
}

export async function GET() {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json({
        authenticated: false,
        subscribed: false,
        used: 0,
        limit: FREE_DESIGN_LIMIT,
        remaining: FREE_DESIGN_LIMIT,
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        subscribed: false,
        used: 0,
        limit: FREE_DESIGN_LIMIT,
        remaining: FREE_DESIGN_LIMIT,
      });
    }

    let subscribed = false;
    try {
      subscribed = await isSubscriber(supabase, user.id);
    } catch {
      subscribed = false;
    }

    const status = await getDesignQuotaStatus(supabase, user.id, subscribed);
    return NextResponse.json({
      authenticated: true,
      ...status,
    });
  } catch {
    return NextResponse.json({
      authenticated: false,
      subscribed: false,
      used: 0,
      limit: FREE_DESIGN_LIMIT,
      remaining: FREE_DESIGN_LIMIT,
    });
  }
}

export async function POST(request: NextRequest) {
  let lockedUserId: string | null = null;

  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json(
        { code: 'UNAVAILABLE', error: 'Authentication is not configured in this environment.' },
        { status: 503 },
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          code: 'AUTH_REQUIRED',
          error: 'Sign in for free to generate your restaurant design.',
        },
        { status: 401 },
      );
    }

    let body: { prompt?: unknown; aspectRatio?: unknown; slug?: unknown };
    try {
      body = (await request.json()) as { prompt?: unknown; aspectRatio?: unknown; slug?: unknown };
    } catch {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (prompt.length < 10 || prompt.length > 1200) {
      return NextResponse.json(
        { error: 'Please enter a design prompt between 10 and 1,200 characters.' },
        { status: 400 },
      );
    }

    const rawRatio = typeof body.aspectRatio === 'string' ? body.aspectRatio : '16:9';
    const aspectRatio: AspectRatio = ALLOWED_RATIOS.has(rawRatio as AspectRatio)
      ? (rawRatio as AspectRatio)
      : '16:9';

    const slug =
      typeof body.slug === 'string' && body.slug.trim().length <= 120
        ? body.slug.trim()
        : undefined;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          code: 'UNAVAILABLE',
          error: 'AI image generation is not configured on the server yet.',
        },
        { status: 503 },
      );
    }

    if (!allowBurst(user.id)) {
      return NextResponse.json(
        { code: 'RATE_LIMITED', error: 'Too many requests in a short time. Please wait a moment.' },
        { status: 429 },
      );
    }

    if (!acquireDesignLock(user.id)) {
      return NextResponse.json(
        { code: 'IN_FLIGHT', error: 'A design is already generating for your account. Please wait.' },
        { status: 429 },
      );
    }
    lockedUserId = user.id;

    let subscribed = false;
    try {
      subscribed = await isSubscriber(supabase, user.id);
    } catch {
      subscribed = false;
    }

    // Explicitly read Supabase first to check if this free account already generated an image.
    const precheck = await getDesignQuotaStatus(supabase, user.id, subscribed);
    if (!subscribed && precheck.used >= FREE_DESIGN_LIMIT) {
      return NextResponse.json(
        {
          code: 'LIMIT_REACHED',
          subscribed: false,
          used: precheck.used,
          limit: FREE_DESIGN_LIMIT,
          remaining: 0,
          error:
            'You have already used your 1 free AI design generation on this account. Subscribe to Restaurant Dom — the all-in-one small & mid-size restaurant management tool — to keep generating designs.',
        },
        { status: 403 },
      );
    }

    const claim = await claimDesignQuota(supabase, user.id, subscribed, slug);
    if (!claim.allowed) {
      const status =
        claim.code === 'LIMIT_REACHED'
          ? 403
          : claim.code === 'DAILY_LIMIT_REACHED'
            ? 429
            : 503;
      return NextResponse.json(
        {
          code: claim.code,
          subscribed: claim.subscribed,
          used: claim.used,
          limit: claim.limit,
          remaining: Math.max(0, claim.limit - claim.used),
          error: claim.message,
        },
        { status },
      );
    }

    const model = process.env.GEMINI_IMAGE_MODEL || DEFAULT_IMAGE_MODEL;
    const enhancedPrompt = [
      'Photorealistic architectural visualization for a commercial restaurant or cafe design concept.',
      'Clean lighting, realistic equipment and material proportions, coherent circulation paths, no watermarks or gibberish text.',
      prompt,
    ].join(' ');

    let generated: { data: string; mimeType: string } | null = null;
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { apiVersion: 'v1beta', timeout: 110_000 },
      });

      const interaction = await ai.interactions.create({
        model,
        input: enhancedPrompt,
        response_modalities: ['text', 'image'],
        generation_config: { thinking_level: 'medium' },
        response_format: {
          type: 'image',
          mime_type: 'image/png',
          aspect_ratio: aspectRatio,
          image_size: '1K',
        },
      });

      generated = extractImageFromInteraction(interaction);
    } catch (err) {
      console.error('[tools/generate-design] Gemini error:', err instanceof Error ? err.message : 'unknown');
      await refundDesignQuota(supabase, user.id, claim.source);
      return NextResponse.json(
        {
          code: 'UPSTREAM_ERROR',
          error: 'Gemini AI could not generate the image right now. Your generation credit was not used — please try again.',
        },
        { status: 502 },
      );
    }

    if (!generated?.data) {
      await refundDesignQuota(supabase, user.id, claim.source);
      return NextResponse.json(
        {
          code: 'EMPTY_IMAGE',
          error: 'No image was returned for that prompt. Your generation credit was not used — please rephrase and try again.',
        },
        { status: 502 },
      );
    }

    const effectiveLimit = claim.subscribed ? SUBSCRIBER_DAILY_DESIGN_LIMIT : FREE_DESIGN_LIMIT;

    return NextResponse.json({
      imageDataUrl: `data:${generated.mimeType};base64,${generated.data}`,
      mimeType: generated.mimeType,
      model,
      subscribed: claim.subscribed,
      used: claim.used,
      limit: effectiveLimit,
      remaining: Math.max(0, effectiveLimit - claim.used),
    });
  } catch (err) {
    console.error('[tools/generate-design] unexpected error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'Unexpected error while generating your design. Please try again.' },
      { status: 500 },
    );
  } finally {
    if (lockedUserId) releaseDesignLock(lockedUserId);
  }
}
