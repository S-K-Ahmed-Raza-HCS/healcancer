import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// GET SINGLE REVIEWER
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const reviewer = await prisma.reviewer.findUnique({
            where: { id },
        });

        if (!reviewer) {
            return new NextResponse('Reviewer not found', { status: 404 });
        }

        return NextResponse.json(reviewer);
    } catch (error) {
        console.error('[REVIEWER_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// UPDATE REVIEWER
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { userId } = await auth();
        const { id } = await params;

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

        const updatedReviewer = await prisma.reviewer.update({
            where: { id },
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

        return NextResponse.json(updatedReviewer);
    } catch (error) {
        console.error('[REVIEWER_UPDATE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// DELETE REVIEWER
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { userId } = await auth();
        const { id } = await params;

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

        // Check if reviewer has associated blogs
        const blogCount = await prisma.blog.count({
            where: { reviewerId: id },
        });

        if (blogCount > 0) {
            return new NextResponse('Cannot delete reviewer with associated blogs. Reassign or delete their blogs first.', { status: 400 });
        }

        await prisma.reviewer.delete({
            where: { id },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('[REVIEWER_DELETE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
