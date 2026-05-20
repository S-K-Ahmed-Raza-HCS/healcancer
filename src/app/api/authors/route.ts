import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// GET ALL AUTHORS
export async function GET(req: Request) {
    try {
        const authors = await prisma.author.findMany({
            orderBy: {
                name: 'asc',
            },
        });

        return NextResponse.json(authors);
    } catch (error) {
        console.error('[AUTHORS_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// CREATE AUTHOR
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
        const { name, image, description, occupation, position } = body;

        if (!name) {
            return new NextResponse('Name is required', { status: 400 });
        }

        const author = await prisma.author.create({
            data: {
                name,
                image,
                description,
                occupation,
                position,
            },
        });

        return NextResponse.json(author);
    } catch (error) {
        console.error('[AUTHORS_POST]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
