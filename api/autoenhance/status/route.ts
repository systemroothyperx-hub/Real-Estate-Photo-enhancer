import { NextResponse } from 'next/server';
import { fetchRemoteImageStatus, resolveServerApiKey, serverLog } from '@/lib/autoenhance-server';
import { getAutoenhanceRecord } from '@/lib/autoenhance-state';

export const runtime = 'nodejs';

const TERMINAL_STATUSES = new Set(['PROCESSED', 'FAILED', 'ERROR', 'EXPIRED']);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get('imageId');
    const refresh = searchParams.get('refresh') === 'true';

    if (!imageId) {
      return NextResponse.json({ message: 'imageId is required' }, { status: 400 });
    }

    let record = getAutoenhanceRecord(imageId);

    // Fallback sync protects against webhook delivery delays/failures.
    if (refresh || !record || (!TERMINAL_STATUSES.has(record.status) && Date.now() - record.updatedAt > 15000)) {
      const apiKey = resolveServerApiKey();
      const remote = await fetchRemoteImageStatus(imageId, apiKey);
      record = getAutoenhanceRecord(imageId) || {
        imageId,
        status: remote.status,
        error: remote.error,
        updatedAt: Date.now(),
      };
    }

    serverLog('status:served', {
      imageId,
      status: record.status,
      updatedAt: record.updatedAt,
    });

    return NextResponse.json({
      imageId,
      status: record.status.toLowerCase(),
      progress: record.status === 'PROCESSED' ? 100 : record.status === 'PROCESSING' ? 60 : 20,
      error: record.error,
      updatedAt: record.updatedAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch status';
    serverLog('status:error', { message, error });
    return NextResponse.json({ message }, { status: 500 });
  }
}
