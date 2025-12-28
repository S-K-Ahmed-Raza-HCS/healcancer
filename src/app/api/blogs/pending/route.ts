import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { BlogStatus } from '@prisma/client';

export async function GET() {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Check if superadmin
        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });

        if (dbUser?.role !== 'superadmin') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const blogs = await prisma.blog.findMany({
            where: {
                status: BlogStatus.PENDING_APPROVAL,
            },
            include: {
                author: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                        imageUrl: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json(blogs);
    } catch (error) {
        console.error('[BLOGS_PENDING_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
