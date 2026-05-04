import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import {
  extractWebhookImageId,
  extractWebhookStatus,
  serverLog,
} from '@/lib/autoenhance-server';
import { patchAutoenhanceRecord } from '@/lib/autoenhance-state';

export const runtime = 'nodejs';

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return timingSafeEqual(aBuf, bBuf);
}

function extractProvidedSecret(request: Request): string {
  const authHeader = request.headers.get('authorization') || '';

  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return (
    request.headers.get('x-autoenhance-webhook-authentication') ||
    request.headers.get('x-webhook-authentication') ||
    request.headers.get('webhook-authentication') ||
    request.headers.get('x-webhook-secret') ||
    request.headers.get('x-autoenhance-signature') ||
    authHeader ||
    ''
  ).trim();
}

export async function POST(request: Request) {
  try {
    const expectedSecret = (process.env.AUTOENHANCE_WEBHOOK_AUTH_VALUE || '').trim();
    if (expectedSecret) {
      const providedSecret = extractProvidedSecret(request);
      if (!providedSecret || !safeEqual(providedSecret, expectedSecret)) {
        serverLog('webhook:auth-failed', {
          hasProvided: Boolean(providedSecret),
        });
        return NextResponse.json({ message: 'Unauthorized webhook request' }, { status: 401 });
      }
    }

    const payload = (await request.json()) as Record<string, unknown>;

    const imageId = extractWebhookImageId(payload);
    const status = extractWebhookStatus(payload);
    const error = (payload.error as string | undefined) || ((payload.data as Record<string, unknown> | undefined)?.error as string | undefined);

    serverLog('webhook:received', {
      imageId,
      status,
      keys: Object.keys(payload || {}),
      authValidated: Boolean(expectedSecret),
    });

    if (!imageId) {
      return NextResponse.json({ message: 'image id not found in webhook payload' }, { status: 400 });
    }

    patchAutoenhanceRecord(imageId, {
      status,
      error,
      payload,
      updatedAt: Date.now(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid webhook payload';
    serverLog('webhook:error', { message, error });
    return NextResponse.json({ message }, { status: 400 });
  }
}
