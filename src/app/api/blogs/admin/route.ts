import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { BlogStatus } from '@prisma/client';

export async function GET(req: Request) {
    try {
        const { userId } = await auth();
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');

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

        const where: any = {};
        if (status) {
            const statuses = status.split(',');
            if (statuses.length > 1) {
                where.status = {
                    in: statuses as BlogStatus[],
                };
            } else {
                where.status = status as BlogStatus;
            }
        }

        const blogs = await prisma.blog.findMany({
            where,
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
                updatedAt: 'desc', // Show recently updated first
            },
        });

        return NextResponse.json(blogs);
    } catch (error) {
        console.error('[BLOGS_ADMIN_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
