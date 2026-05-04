import { NextResponse } from 'next/server';
import {
  autoenhanceRequest,
  mapEnhancementsToSettings,
  parseCreateResponse,
  resolveServerApiKey,
  serverLog,
  uploadSourceToSignedUrl,
} from '@/lib/autoenhance-server';
import { patchAutoenhanceRecord } from '@/lib/autoenhance-state';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const apiKey = resolveServerApiKey();
    const formData = await request.formData();

    const file = formData.get('file');
    const enhancementsRaw = formData.get('enhancements');

    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'file is required' }, { status: 400 });
    }

    const enhancements = enhancementsRaw ? JSON.parse(String(enhancementsRaw)) : {};
    const settings = mapEnhancementsToSettings(enhancements);

    const requestOrigin = new URL(request.url).origin;
    const publicBaseUrl = process.env.AUTOENHANCE_WEBHOOK_BASE_URL || requestOrigin;
    const webhookUrl = `${publicBaseUrl}/api/autoenhance/webhook`;

    const payload = {
      image_name: file.name,
      contentType: file.type || 'image/jpeg',
      settings,
      webhook_url: webhookUrl,
      webhookUrl,
    };

    serverLog('process:create-payload', {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      webhookUrl,
      settings,
    });

    const createResponse = await autoenhanceRequest<Record<string, unknown>>(
      '/v3/images',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
      apiKey
    );

    const { imageId, uploadUrl } = parseCreateResponse(createResponse);

    await uploadSourceToSignedUrl(uploadUrl, file);

    patchAutoenhanceRecord(imageId, {
      status: 'UPLOADED',
      payload: createResponse,
      updatedAt: Date.now(),
    });

    return NextResponse.json({
      imageId,
      status: 'uploaded',
      webhookUrl,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to process image';
    serverLog('process:error', { message, error });
    return NextResponse.json({ message }, { status: 500 });
  }
}
