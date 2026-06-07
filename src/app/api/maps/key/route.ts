import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GEMINI_API_KEY || "";
        return NextResponse.json({ key: apiKey });
    } catch (error) {
        console.error('[MAPS_KEY_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
