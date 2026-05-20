import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// GET SINGLE AUTHOR
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const author = await prisma.author.findUnique({
            where: { id },
        });

        if (!author) {
            return new NextResponse('Author not found', { status: 404 });
        }

        return NextResponse.json(author);
    } catch (error) {
        console.error('[AUTHOR_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// UPDATE AUTHOR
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
        const { name, image, description, occupation, position } = body;

        if (!name) {
            return new NextResponse('Name is required', { status: 400 });
        }

        const updatedAuthor = await prisma.author.update({
            where: { id },
            data: {
                name,
                image,
                description,
                occupation,
                position,
            },
        });

        return NextResponse.json(updatedAuthor);
    } catch (error) {
        console.error('[AUTHOR_UPDATE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// DELETE AUTHOR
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

        // Check if author has associated blogs
        const blogCount = await prisma.blog.count({
            where: { blogAuthorId: id },
        });

        if (blogCount > 0) {
            return new NextResponse('Cannot delete author with associated blogs. Reassign or delete their blogs first.', { status: 400 });
        }

        await prisma.author.delete({
            where: { id },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('[AUTHOR_DELETE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
