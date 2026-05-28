import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
    try {
        const { userId } = await auth();
        
        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const reviewers = await prisma.user.findMany({
            where: {
                role: {
                    in: ['DOCTOR', 'SUPERADMIN']
                }
            },
            select: {
                id: true,
                clerkId: true,
                firstName: true,
                lastName: true,
                role: true,
                qualification: true,
            },
            orderBy: {
                firstName: 'asc'
            }
        });

        return NextResponse.json(reviewers);
    } catch (error) {
        console.error('[REVIEWERS_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
