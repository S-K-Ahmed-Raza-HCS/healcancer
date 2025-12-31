import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { userId } = await auth();
        const { id } = await params;

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });

        if (!dbUser || dbUser.role !== 'superadmin') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const body = await req.json();
        const { isFeatured } = body;

        const blog = await prisma.blog.update({
            where: { id },
            data: { isFeatured },
        });

        return NextResponse.json(blog);
    } catch (error) {
        console.error('[BLOG_FEATURE_TOGGLE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
