import { NextResponse } from 'next/server';
import { extractTextFromImage } from '@/lib/ocr';

export async function POST(req: Request) {
    try {
        console.log('[OCR API] Received request');
        const body = await req.json();
        const { imageUrl } = body;

        if (!imageUrl) {
            console.error('[OCR API] Missing imageUrl');
            return NextResponse.json({ error: 'Missing imageUrl' }, { status: 400 });
        }

        console.log(`[OCR API] Processing URL: ${imageUrl}`);
        const text = await extractTextFromImage(imageUrl);

        return NextResponse.json({ text });
    } catch (error: any) {
        console.error("[OCR API] Error:", error);
        return NextResponse.json({ error: error.message || 'OCR failed' }, { status: 500 });
    }
}
