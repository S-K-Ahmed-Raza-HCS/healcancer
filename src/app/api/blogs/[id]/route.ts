import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { BlogStatus } from '@prisma/client';

// GET SINGLE BLOG
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const blog = await prisma.blog.findUnique({
            where: { id },
            include: {
                author: {
                    select: {
                        firstName: true,
                        lastName: true,
                        imageUrl: true,
                        email: true,
                    }
                },
                blogAuthor: true,
                reviewerProfile: true
            }
        });

        if (!blog) {
            return new NextResponse('Blog not found', { status: 404 });
        }

        return NextResponse.json(blog);
    } catch (error) {
        console.error('[BLOG_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// UPDATE BLOG (Draft/Rejected only, or Superadmin)
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { userId } = await auth();
        const { id } = await params;

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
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

        const blog = await prisma.blog.findUnique({
            where: { id },
        });

        if (!blog) {
            return new NextResponse('Blog not found', { status: 404 });
        }

        // Check if user is superadmin
        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });
        const isSuperAdmin = dbUser?.role === 'SUPERADMIN';

        if (blog.authorId !== userId && !isSuperAdmin) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        if (!isSuperAdmin && (blog.status !== BlogStatus.DRAFT && blog.status !== BlogStatus.REJECTED)) {
            return new NextResponse('Cannot edit blog unless it is Draft or Rejected', { status: 400 });
        }

        // Update slug if title changed
        let slug = blog.slug;
        if (title && title !== blog.title) {
            slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            const existingSlug = await prisma.blog.findFirst({
                where: {
                    slug,
                    NOT: { id: blog.id }
                }
            });
            if (existingSlug) {
                slug = `${slug}-${Date.now()}`;
            }
        }

        // Determine new status
        // If superadmin, keep existing status (unless they want to change it - but API doesn't accept status in body yet)
        // If author, force to DRAFT (as per original logic, likely to require re-approval)
        const newStatus = isSuperAdmin ? undefined : BlogStatus.DRAFT;

        const updatedBlog = await prisma.blog.update({
            where: { id },
            data: {
                title,
                content,
                featuredImage,
                slug,
                blogAuthorId: blogAuthorId || null,
                reviewerId: reviewerId || null,
                seoTitle: seoTitle || null,
                seoDescription: seoDescription || null,
                seoKeywords: seoKeywords || null,
                directSummary: directSummary || null,
                approvedBy: approvedBy || null,
                ...(newStatus && { status: newStatus }),
            },
        });

        return NextResponse.json(updatedBlog);
    } catch (error) {
        console.error('[BLOG_UPDATE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

// DELETE BLOG
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

        // Check if user is superadmin
        const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
        });
        const isSuperAdmin = dbUser?.role === 'SUPERADMIN';

        if (blog.authorId !== userId && !isSuperAdmin) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        await prisma.blog.delete({
            where: { id },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('[BLOG_DELETE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
