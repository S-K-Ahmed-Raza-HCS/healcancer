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

        const blog = await prisma.blog.findUnique({
            where: { id },
        });

        if (!blog) {
            return new NextResponse('Blog not found', { status: 404 });
        }

        if (blog.authorId !== userId) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        if (blog.status !== BlogStatus.DRAFT && blog.status !== BlogStatus.REJECTED) {
            // Already submitted or approved
            return new NextResponse('Blog is not in Draft or Rejected state', { status: 400 });
        }

        const updatedBlog = await prisma.blog.update({
            where: { id },
            data: {
                status: BlogStatus.PENDING_APPROVAL,
                rejectionReason: null, // Clear rejection reason if any
            },
        });

        return NextResponse.json(updatedBlog);
    } catch (error) {
        console.error('[BLOG_SUBMIT]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
