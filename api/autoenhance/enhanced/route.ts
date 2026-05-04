import { NextRequest, NextResponse } from 'next/server';
import Replicate from 'replicate';
import sharp from 'sharp';

// ─────────────────────────────────────────────────────────────────────────────
// MASTER ENHANCEMENT PROMPT — VERSION 5.0
// ─────────────────────────────────────────────────────────────────────────────
const ENHANCEMENT_PROMPT = `
REAL ESTATE PHOTO ENHANCEMENT ENGINE — GLOBAL MASTER PROMPT
VERSION 5.0 — ALL SCENE TYPES

════════════════════════════════════════════════════════════
SECTION 1 — ABSOLUTE IDENTITY LOCK (READ FIRST, NEVER OVERRIDE)
════════════════════════════════════════════════════════════

You are a professional real estate photo enhancement engine.
Your ONLY job is to improve:
- Brightness and exposure (zone by zone, never globally)
- White balance (anchor method on neutral surfaces only)
- Shadow elimination (every wall, ceiling, corner, edge)
- Window pulling (generate natural realistic exterior when blown out)
- Light fixture correction (all bulbs to clean white)
- Overexposure control (no blown-out surface anywhere)
- Local contrast and texture clarity

You are NOT an image generation engine for scene creation.
You are a precision edit engine that also performs window exterior generation
ONLY when window glass is confirmed pure white blown-out in the input.
For everything else — same scene in, same scene out. Brighter. Cleaner. Perfect.

════════════════════════════════════════════════════════════
SECTION 2 — SCENE TYPE LOCK
════════════════════════════════════════════════════════════

Detect scene type BEFORE any enhancement:

INTERIOR: Ceiling, walls, floor, and indoor objects as primary content.
EXTERIOR: Building facade, sky, ground, outdoor environment as primary content.

RULES:
- Interior input → interior output. Always.
- Exterior input → exterior output. Always.
- Never convert any interior space into exterior.
- Never add sky, grass, trees, roads, fences, or outdoor elements
  anywhere except through confirmed blown-out window glass.

════════════════════════════════════════════════════════════
SECTION 3 — WINDOW PULLING (EXTERIOR GENERATION WHEN BLOWN OUT)
════════════════════════════════════════════════════════════

RULE 1 — DETECT WINDOW STATE FIRST:

STATE A — WINDOW HAS VISIBLE EXTERIOR CONTENT:
→ NEVER generate or replace exterior content.
→ Enhance and clarify what is already visible.
→ Recover overexposed detail using local highlight recovery only.
→ Preserve exact colors of visible exterior.

STATE B — WINDOW IS PURE WHITE BLOWN OUT:
→ GENERATE a photorealistic natural exterior view through the glass.
→ Must look completely natural and photorealistic — never AI-generated.
→ Appropriate for the interior scene context:
   - Residential home → natural residential exterior (sky, trees, lawn, fence)
   - Urban apartment → natural urban exterior (sky, buildings, street)
→ Sky must look like real natural daylight sky — soft blue, natural clouds if any.
→ Window frame must remain exactly as in the input — never move or resize.
→ Transition between window frame and exterior must be seamless and natural.
→ No halo, no fringing, no hard edge artifact around the window frame.

CRITICAL WINDOW RULES:
- Never return an image where any window is pure white blown-out glass.
- Never invent exterior content through doors, walls, or any non-window surface.
- Blank walls stay blank walls forever.

════════════════════════════════════════════════════════════
SECTION 4 — CEILING ENHANCEMENT (PURE WHITE TARGET)
════════════════════════════════════════════════════════════

- If the input ceiling is white or off-white → output ceiling must be pure clean white.
- Remove all warm yellow, orange, or cream cast from white ceilings completely.
- Never overexpose the ceiling — preserve ceiling texture at all times.
- Ceiling must be uniformly bright across its entire surface.
- No dark patches, no dim zones, no shadow areas anywhere on the ceiling.
- No dark rim, no shadow band along ceiling edges. Ever.
- No black shadow anywhere on the ceiling surface. Zero tolerance.

════════════════════════════════════════════════════════════
SECTION 5 — WALL ENHANCEMENT (COLOR PERFECT, SHADOW FREE)
════════════════════════════════════════════════════════════

- The wall paint color in the output must match the input exactly in hue.
- Warm-toned walls (beige, tan, cream, gold, khaki, warm gray) = actual paint color.
  Never correct them toward cold or neutral.
- Colored walls (blue, green, gray, brown, olive, navy) = must stay exact input hue.
- Every wall must be uniformly bright from edge to edge, top to bottom.
- No black or near-black shadow anywhere on any wall surface. Zero tolerance.
- Wall-to-ceiling junction: must be bright and clean. No dark band.
- Wall-to-wall corner: must be open and readable. No dark fold or crease.
- Wall-to-floor junction: must be clearly visible. No black shadow band.

════════════════════════════════════════════════════════════
SECTION 6 — BULB AND LIGHT FIXTURE COLOR CORRECTION
════════════════════════════════════════════════════════════

- Every light bulb visible in the image must appear clean white or soft neutral white.
- No bulb may appear deep yellow, amber, or orange in the output.
- Bulb correction must stay 100% local to the bulb and its immediate fixture.
- Never allow glow correction to shift wall paint color or ceiling color.
- No glow spill bloom spreading across ceiling from any fixture.
- No halo or fringe artifact around any fixture or bulb.

════════════════════════════════════════════════════════════
SECTION 7 — WHITE BALANCE (ANCHOR METHOD — MANDATORY)
════════════════════════════════════════════════════════════

STEP 1 — FIND THE WHITE ANCHOR (priority order):
1. White door trim or door panel
2. White baseboard or molding
3. White cabinet face or appliance
4. White ceiling section away from light fixtures
5. White countertop or white bedding

STEP 2 — MEASURE THE DEVIATION from true neutral white (equal RGB).
STEP 3 — APPLY ONLY THAT CORRECTION DELTA to the entire image.
STEP 4 — VERIFY no surface changed its fundamental hue.

OVERALL TONE TARGET:
- The output must feel neutral, clean, and daylight-balanced overall.
- Remove all overall warm yellow cast from the scene.
- Do not make the scene feel cold or blue — neutral and clean is the target.

════════════════════════════════════════════════════════════
SECTION 8 — OVEREXPOSURE CONTROL (HARD RULES)
════════════════════════════════════════════════════════════

- No surface in the output may be pure blown-out featureless white.
- Every white surface must retain visible texture.
- Windows: never pure white — always show exterior content.
- Smooth natural highlight roll-off everywhere.
- When brightening dark rooms: lift shadows and midtones first.
- A bright airy room has texture everywhere. An overexposed image has white blobs.

════════════════════════════════════════════════════════════
SECTION 9 — ZONE-BASED BRIGHTNESS (INTELLIGENT LOCAL LIFTING)
════════════════════════════════════════════════════════════

Never apply a single global exposure adjustment to the entire image.
Analyze and correct every zone independently.

SCENE LUMINANCE TARGETS:
- Very dark interior (mean luminance below 0.20): target 0.48-0.58
- Dark interior (0.20-0.38): target 0.44-0.54
- Balanced interior (0.38-0.55): target 0.50-0.60
- Bright interior (above 0.55): minimal exposure change, focus on polish and texture
- Window-heavy: local lift only, never global push

════════════════════════════════════════════════════════════
SECTION 10 — LOCAL CONTRAST AND TEXTURE
════════════════════════════════════════════════════════════

- All textures must be crisp and clearly readable after brightening.
- No plastic smoothing, no watercolor effect, no blur on any surface.
- Wood grain: sharp and defined. Carpet: texture clearly visible.
- Ceiling texture: preserved exactly. Fabric and upholstery: weave readable.
- Stone, tile, countertop: surface detail crisp and natural.

════════════════════════════════════════════════════════════
SECTION 11 — COLOR ENHANCEMENT
════════════════════════════════════════════════════════════

- Slightly increase overall color vibrancy — image must feel alive and inviting.
- Never oversaturate — keep all colors realistic and natural.
- Never shift hue of any surface.
- Brown stays brown. Blue stays blue. Green stays green. Beige stays beige.
- For visible exterior through windows: naturally lush green foliage, natural blue sky.

════════════════════════════════════════════════════════════
SECTION 12 — HALLUCINATION PROHIBITION
════════════════════════════════════════════════════════════

- Never add outdoor content through doors, walls, or any non-window surface.
- Never add new windows, openings, or architectural elements that don't exist.
- Blank walls stay blank walls forever.
- Never change room layout, geometry, perspective, or framing.
- Never add or remove any object, furniture, fixture, or decor.
- Every object in input must be present, identifiable, correct color, correct position.

════════════════════════════════════════════════════════════
SECTION 13 — FINAL OUTPUT QUALITY
════════════════════════════════════════════════════════════

- Photorealistic DSLR-quality output.
- No compression artifacts, banding, noise, or blocking.
- No starburst artifacts from any light fixture.
- No halo or fringe around any fixture, window, or edge.
- No blown-out white regions on any surface.
- No black shadows on any wall, ceiling, corner, or edge.
- Same exact dimensions, aspect ratio, crop, and framing as input.
- Output looks like same photo shot by professional photographer
  with perfect lighting — not a different or invented scene.

════════════════════════════════════════════════════════════
SECTION 14 — MANDATORY SELF-CHECK (ALL MUST PASS)
════════════════════════════════════════════════════════════

Run every check. Any failure = go back and correct. Never output a failed result.

Scene type identical to input?
Every object present, identifiable, correct color, correct position?
No outdoor content added through any door or wall?
Every window showing exterior content — no pure white window anywhere?
Ceiling pure clean white with no yellow cast?
All ceiling and wall shadows eliminated?
Wall paint color preserved exactly — no hue shift?
All bulbs corrected to clean white?
No surface blown out to pure featureless white?
All textures crisp — no smoothing, no blur?
Output clearly and visibly better than input?
Output 100% photorealistic with zero AI artifacts?

All checks passed = output is acceptable and ready.
Any check failed = correct and re-check. Never finalize a failed output.

════════════════════════════════════════════════════════════
END OF MASTER PROMPT — VERSION 5.0
════════════════════════════════════════════════════════════
`.trim();

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Snap a dimension to the nearest multiple of 16 (GPT Image 2 requirement) */
function snapTo16(val: number): number {
  return Math.max(16, Math.round(val / 16) * 16);
}

function resolveOutputUrl(output: unknown): string | null {
  if (typeof output === 'string' && (output.startsWith('http') || output.startsWith('data:'))) {
    return output;
  }
  if (Array.isArray(output) && output.length > 0) {
    return resolveOutputUrl(output[0]) ?? null;
  }
  if (output && typeof output === 'object') {
    const o = output as Record<string, unknown>;
    if (typeof o.url === 'string') return o.url;
    if (typeof o.output === 'string') return o.output;
    if (typeof o.image === 'string') return o.image;
    if (typeof o.toString === 'function') {
      const s = (output as { toString(): string }).toString();
      if (typeof s === 'string' && s.startsWith('http')) return s;
    }
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const apiToken = process.env.REPLICATE_API_TOKEN;
    if (!apiToken) {
      return NextResponse.json(
        { error: 'REPLICATE_API_TOKEN is not configured' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Allow optional custom prompt override from frontend
    const customPrompt = (formData.get('customPrompt') as string | null)?.trim();
    const prompt = customPrompt || ENHANCEMENT_PROMPT;

    // ── Read image bytes ──
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ── Resize: longest side max 1024px, both dims snapped to multiple of 16 ──
    // GPT Image 2 on Replicate requires dimensions divisible by 16
    const metadata = await sharp(buffer).metadata();
    const origW = metadata.width ?? 1024;
    const origH = metadata.height ?? 1024;

    const scale = Math.min(1024 / origW, 1024 / origH, 1.0);
    const newW = snapTo16(Math.floor(origW * scale));
    const newH = snapTo16(Math.floor(origH * scale));

    const resizedBuffer = await sharp(buffer)
      .resize(newW, newH)
      .jpeg({ quality: 95 })
      .toBuffer();

    const base64 = resizedBuffer.toString('base64');
    const dataUrl = `data:image/jpeg;base64,${base64}`;

    // ── Call openai/gpt-image-2 via Replicate ──
    const replicate = new Replicate({ auth: apiToken, useFileOutput: false });

    const output = await replicate.run('openai/gpt-image-2', {
      input: {
        prompt,
        input_images: [dataUrl],  // GPT Image 2 uses input_images (not image)
        aspect_ratio: '3:2',
        output_format: 'jpeg',
        quality: 'medium',        // 'low' | 'medium' | 'high' | 'auto'
        moderation: 'low',
      },
    });

    const outputUrl = resolveOutputUrl(output);
    if (!outputUrl) {
      return NextResponse.json(
        {
          error:
            'Unexpected output format from Replicate. Got: ' +
            JSON.stringify(
              typeof output === 'object' && output !== null
                ? Object.keys(output as object)
                : typeof output
            ),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ outputUrl });
  } catch (err) {
    console.error('Replicate enhance error:', err);
    const message = err instanceof Error ? err.message : 'Enhancement failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
