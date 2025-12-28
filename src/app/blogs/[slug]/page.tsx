import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { RichTextEditor } from '@/components/RichTextEditor';
import { BlogStatus } from '@prisma/client';
import { Metadata } from 'next';

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    
    // To generate metadata, we need to fetch the blog. 
    // Since this is a server component, we can do it directly.
    // However, for optimization, we might want to cache? 
    // Prisma requests are usually fast.
    const blog = await prisma.blog.findFirst({
         where: { 
             slug,
             status: BlogStatus.PUBLISHED 
         },
    });

    if (!blog) {
        return {
            title: 'Blog Not Found',
        };
    }

    return {
        title: blog.title,
        description: `Read ${blog.title} on our blog.`,
        openGraph: {
            title: blog.title,
            description: `Read ${blog.title} on our blog.`,
            type: 'article',
            // images: blog.featuredImage ? [blog.featuredImage] : [],
        },
    };
}

export default async function PublicBlogPage({ params }: Props) {
    const { slug } = await params;

    const blog = await prisma.blog.findFirst({
        where: {
            slug,
            status: BlogStatus.PUBLISHED,
        },
        include: {
            author: {
                select: {
                    firstName: true,
                    lastName: true,
                    imageUrl: true,
                },
            },
        },
    });

    if (!blog) {
        notFound();
    }

    return (
        <div className="container mx-auto py-10 px-4 md:px-0 max-w-4xl">
            <article className="prose lg:prose-xl mx-auto dark:prose-invert prose-headings:text-[#625f5f] prose-p:text-[#625f5f] prose-strong:text-[#625f5f] prose-li:text-[#625f5f] prose-a:text-[#625f5f] max-w-none">
                <h1 className="mb-4 text-4xl font-extrabold tracking-tight lg:text-5xl text-[#625f5f]">{blog.title}</h1>
                
                <div className="flex items-center gap-4 mb-8 text-[#625f5f] not-prose">
                    {blog.author.imageUrl && (
                        <img 
                            src={blog.author.imageUrl} 
                            alt={`${blog.author.firstName} ${blog.author.lastName}`} 
                            className="h-10 w-10 rounded-full"
                        />
                    )}
                    <div>
                        <p className="font-medium text-[#625f5f]">
                            {blog.author.firstName} {blog.author.lastName}
                        </p>
                        <p className="text-sm text-[#625f5f]">
                            {new Date(blog.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {blog.featuredImage && (
                    <div className="mb-8 overflow-hidden rounded-lg">
                        <img 
                            src={blog.featuredImage} 
                            alt={blog.title} 
                            className="w-full h-auto object-cover max-h-[500px]"
                        />
                    </div>
                )}
                
                {/* 
                    We use RichTextEditor in read-only mode, OR we could just render the HTML string directly 
                    if we trust it (sanitized) and used `editor.getHTML()`. 
                    Using the component ensures consistent rendering with the editor.
                    However, passing `editable={false}` to generic client component in server component is fine, 
                    but `RichTextEditor` is a client component ('use client').
                    So it works.
                */}
                <div className="mt-8">
                    <RichTextEditor content={(blog.content as string) || ''} onChange={() => {}} editable={false} />
                </div>
            </article>
        </div>
    );
}
