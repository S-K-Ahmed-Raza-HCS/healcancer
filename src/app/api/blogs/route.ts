import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { BlogStatus } from '@prisma/client';

// CREATE BLOG (DRAFT)
export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        const user = await currentUser();

        if (!userId || !user) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Check if user is admin or superadmin
        // Assuming role is stored in publicMetadata or we check database user
        // For now, let's check database user as per schema
        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });

        if (!dbUser || (dbUser.role !== 'ADMIN' && dbUser.role !== 'SUPERADMIN')) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const body = await req.json();
            const { 
                title, 
                content, 
                featuredImage,
                blogAuthorId,
                reviewerId,
                seoTitle,
                seoDescription,
                seoKeywords,
                directSummary,
                approvedBy
            } = body;

            if (!title) {
                return new NextResponse('Title is required', { status: 400 });
            }

            // Generate slug from title
            let slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            // Ensure uniqueness (simple check)
            const existingSlug = await prisma.blog.findUnique({ where: { slug } });
            if (existingSlug) {
                slug = `${slug}-${Date.now()}`;
            }

            const blog = await prisma.blog.create({
                data: {
                    title,
                    slug,
                    content: content || {},
                    featuredImage,
                    authorId: userId,
                    status: BlogStatus.DRAFT,
                    blogAuthorId: blogAuthorId || null,
                    reviewerId: reviewerId || null,
                    seoTitle: seoTitle || null,
                    seoDescription: seoDescription || null,
                    seoKeywords: seoKeywords || null,
                    directSummary: directSummary || null,
                    approvedBy: approvedBy || null,
                },
        });

        return NextResponse.json(blog);
    } catch (error) {
        console.error('[BLOGS_POST]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// GET MY BLOGS (Admin)
export async function GET(req: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const blogs = await prisma.blog.findMany({
            where: {
                authorId: userId,
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        return NextResponse.json(blogs);
    } catch (error) {
        console.error('[BLOGS_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
