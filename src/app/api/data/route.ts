import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET() {
    const { userId } = await auth();

    if (!userId) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const data = await prisma.dataRecord.findMany();
        return NextResponse.json(data);
    } catch (error) {
        console.error('[DATA_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

export async function POST(req: Request) {
    const { userId } = await auth();

    if (!userId) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const body = await req.json();
        const { title, description } = body;

        if (!title) {
            return new NextResponse("Title is required", { status: 400 });
        }

        const record = await prisma.dataRecord.create({
            data: {
                title,
                description,
                status: "active"
            }
        });

        return NextResponse.json(record);
    } catch (error) {
        console.error('[DATA_POST]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
