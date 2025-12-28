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

        if (dbUser?.role !== 'superadmin') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const blog = await prisma.blog.findUnique({
            where: { id },
        });

        if (!blog) {
            return new NextResponse('Blog not found', { status: 404 });
        }

        if (blog.status !== BlogStatus.PENDING_APPROVAL) {
            return new NextResponse('Blog is not pending approval', { status: 400 });
        }

        const updatedBlog = await prisma.blog.update({
            where: { id },
            data: {
                status: BlogStatus.PUBLISHED, // OR APPROVED then PUBLISHED? Requirement says "Approved blog is published"
                approvedBy: userId,
                rejectionReason: null,
            },
        });

        return NextResponse.json(updatedBlog);
    } catch (error) {
        console.error('[BLOG_APPROVE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
