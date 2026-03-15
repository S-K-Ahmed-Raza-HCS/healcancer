import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { BlogStatus } from '@prisma/client';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { userId } = await auth();
        const { id } = await params;

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Check superadmin
        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });

        if (dbUser?.role !== 'SUPERADMIN') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const body = await req.json();
        const { reason } = body;

        if (!reason) {
            return new NextResponse('Rejection reason is required', { status: 400 });
        }

        const blog = await prisma.blog.findUnique({
            where: { id },
        });

        if (!blog) {
            return new NextResponse('Blog not found', { status: 404 });
        }

        const updatedBlog = await prisma.blog.update({
            where: { id },
            data: {
                status: BlogStatus.REJECTED,
                rejectionReason: reason,
                approvedBy: userId, // Track who rejected it? Or maybe rejectedBy field? Schema only has approvedBy. Let's use it as 'reviewer'.
            },
        });

        return NextResponse.json(updatedBlog);
    } catch (error) {
        console.error('[BLOG_REJECT]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
