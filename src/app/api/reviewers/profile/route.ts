import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// GET ALL REVIEWERS
export async function GET(req: Request) {
    try {
        const reviewers = await prisma.reviewer.findMany({
            orderBy: {
                name: 'asc',
            },
        });

        return NextResponse.json(reviewers);
    } catch (error) {
        console.error('[REVIEWERS_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// CREATE REVIEWER
export async function POST(req: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Check if user is admin or superadmin
        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });

        if (!dbUser || (dbUser.role !== 'ADMIN' && dbUser.role !== 'SUPERADMIN')) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const body = await req.json();
        const { name, image, description, occupation, signatureQuote, career, officeLocation } = body;

        if (!name) {
            return new NextResponse('Name is required', { status: 400 });
        }

        const reviewer = await prisma.reviewer.create({
            data: {
                name,
                image,
                description,
                occupation,
                signatureQuote,
                career: career || [],
                officeLocation,
            },
        });

        return NextResponse.json(reviewer);
    } catch (error) {
        console.error('[REVIEWERS_POST]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
