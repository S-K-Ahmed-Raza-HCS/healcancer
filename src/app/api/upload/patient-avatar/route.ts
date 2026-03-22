import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session || session.user?.role !== 'PATIENT') {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return new NextResponse('No file uploaded', { status: 400 });
        }

        // Restrict file size (e.g., 2MB)
        if (file.size > 2 * 1024 * 1024) {
            return new NextResponse('File too large (max 2MB)', { status: 400 });
        }

        // Restrict file type
        if (!file.type.startsWith('image/')) {
            return new NextResponse('Only images are allowed', { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const result = await new Promise<any>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'patient-profiles',
                    transformation: [
                        { width: 400, height: 400, crop: 'fill', gravity: 'face' }
                    ]
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            uploadStream.end(buffer);
        });

        return NextResponse.json({
            secure_url: result.secure_url,
            public_id: result.public_id
        });

    } catch (error) {
        console.error('[PATIENT_AVATAR_UPLOAD]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
