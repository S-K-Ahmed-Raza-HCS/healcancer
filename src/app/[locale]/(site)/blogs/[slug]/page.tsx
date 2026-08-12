import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
// import { RichTextEditor } from '@/components/RichTextEditor'; // Removed, usage replaced
import { BlogContentDisplay } from '@/components/blog/BlogContentDisplay';
import { BlogAuthorFooter } from '@/components/blog/BlogAuthorFooter';
import { BlogReviewerFooter } from '@/components/blog/BlogReviewerFooter';
import { CommentsSection } from '@/components/blog/CommentsSection';
import { BlogStatus } from '@prisma/client';
import { Metadata } from 'next';
import { ArrowLeft, Calendar, Clock, ChevronRight } from 'lucide-react';
import BlogSchema from '@/components/SEO/BlogSchema';

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const blog = await prisma.blog.findFirst({
        where: { slug, status: BlogStatus.PUBLISHED },
    });

    if (!blog) return { title: 'Blog Not Found' };

    const title = blog.seoTitle || blog.title;
    const description = blog.seoDescription || `Read ${blog.title} on our blog.`;
    const keywords = blog.seoKeywords || undefined;

    return {
        title,
        description,
        keywords,
        openGraph: {
            title,
            description,
            type: 'article',
            images: blog.featuredImage ? [blog.featuredImage] : [],
        },
    };
}

export default async function PublicBlogPage({ params }: Props) {
    const { slug } = await params;

    const blog = await prisma.blog.findFirst({
        where: { slug, status: BlogStatus.PUBLISHED },
        include: {
            author: {
                select: { firstName: true, lastName: true, imageUrl: true },
            },
            blogAuthor: true,
            reviewerProfile: true,
            reviewer: {
                select: { firstName: true, lastName: true, role: true, qualification: true }
            }
        },
    });

    if (!blog) notFound();

    // Fetch suggested blogs for sidebar (exclude current, take 3)
    const suggestedBlogs = await prisma.blog.findMany({
        where: {
            id: { not: blog.id },
            status: BlogStatus.PUBLISHED,
        },
        take: 3,
        orderBy: { createdAt: 'desc' },
    });

    // Fetch latest blogs for bottom section (exclude current & suggested, take 3)
    // For simplicity, just taking recent ones excluding current.
    // If you want strict exclusion of sidebar items, we'd need to collect IDs.
    // Given the likely small number of blogs, we allow overlap or just take next batch.
    const moreBlogs = await prisma.blog.findMany({
        where: {
            id: { notIn: [blog.id, ...suggestedBlogs.map(b => b.id)] },
            status: BlogStatus.PUBLISHED,
        },
        take: 3,
        orderBy: { createdAt: 'desc' },
    });


    const authorName = blog.blogAuthor ? blog.blogAuthor.name : `${blog.author?.firstName || ''} ${blog.author?.lastName || ''}`.trim() || 'Heal Cancer Contributor';
    const authorTitle = blog.blogAuthor ? (blog.blogAuthor.occupation || blog.blogAuthor.position || 'Medical Contributor') : 'Medical Contributor';

    const blogSchemaData = {
        title: blog.seoTitle || blog.title,
        description: blog.seoDescription || `Read ${blog.title} on our blog.`,
        publishDate: blog.createdAt.toISOString(),
        modifiedDate: blog.createdAt.toISOString(),
        authorName,
        authorTitle,
        imageUrl: blog.featuredImage || undefined,
        url: `https://healcancersupport.com/blogs/${blog.slug}`,
    };

    return (
        <main className="min-h-screen bg-white font-sans text-gray-900">
            <BlogSchema blog={blogSchemaData} />
            
            <div className="pt-28 pb-16 px-6 lg:px-8 max-w-[1280px] mx-auto">
                {/* Breadcrumb / Back */}
                <Link 
                    href="/blogs" 
                    className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-black mb-8 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to all articles
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12 xl:gap-20">
                    
                    {/* LEFT COLUMN: Main Content */}
                    <article className="w-full min-w-0">
                        {/* Header Info */}
                        <div className="mb-6 space-y-4">
                            <span className="inline-block bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                                Blog
                            </span>
                            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-gray-900 leading-[1.15]" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                                {blog.title}
                            </h1>
                            
                            <div className="flex items-center gap-4 pt-2 border-t border-gray-100 mt-6">
                                {blog.blogAuthor ? (
                                    blog.blogAuthor.image ? (
                                        <img 
                                            src={blog.blogAuthor.image} 
                                            alt={blog.blogAuthor.name} 
                                            className="h-10 w-10 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs border border-blue-100">
                                            {blog.blogAuthor.name.charAt(0)}
                                        </div>
                                    )
                                ) : blog.author?.imageUrl ? (
                                    <img 
                                        src={blog.author.imageUrl} 
                                        alt={`${blog.author.firstName || ''}`} 
                                        className="h-10 w-10 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="h-10 w-10 rounded-full bg-gray-200" />
                                )}
                                <div>
                                    <p className="font-semibold text-sm text-gray-900">
                                        {blog.blogAuthor ? blog.blogAuthor.name : `${blog.author?.firstName || ''} ${blog.author?.lastName || ''}`}
                                        {blog.blogAuthor && (
                                            <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full inline-block">
                                                {blog.blogAuthor.occupation || blog.blogAuthor.position || 'Author'}
                                            </span>
                                        )}
                                    </p>
                                    <div className="flex items-center text-xs text-gray-500 gap-3">
                                        <span className="flex items-center">
                                            <Calendar className="w-3 h-3 mr-1" />
                                            {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </span>
                                        <span className="flex items-center">
                                            <Clock className="w-3 h-3 mr-1" />
                                            5 min read
                                        </span>
                                    </div>
                                    {(blog.reviewerProfile && blog.reviewerProfile.name) ? (
                                        <div className="mt-4 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2 inline-flex items-center gap-2">
                                            <span className="text-sm">🩺</span>
                                            Medically Reviewed by: {blog.reviewerProfile.name} | Verified Date: {new Date(blog.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    ) : (blog.reviewer && blog.reviewer.firstName) ? (
                                        <div className="mt-4 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2 inline-flex items-center gap-2">
                                            <span className="text-sm">🩺</span>
                                            Medically Reviewed by: Dr. {blog.reviewer.firstName} {blog.reviewer.lastName} {blog.reviewer.qualification ? `(${blog.reviewer.qualification})` : ''} | Verified Date: {new Date(blog.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        </div>

                        {/* Direct Summary Snippet */}
                        {blog.directSummary && (
                            <div className="mb-10 bg-blue-50/50 border border-blue-100 rounded-xl p-5 md:p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-blue-600 bg-blue-100 rounded-full p-1.5 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                                    </span>
                                    <h3 className="font-semibold text-blue-900 text-sm tracking-wide uppercase">Quick Answer</h3>
                                </div>
                                <p className="text-blue-900/80 leading-relaxed font-medium">
                                    {blog.directSummary}
                                </p>
                            </div>
                        )}

                        {/* Featured Image */}
                        {blog.featuredImage && (
                            <div className="w-full overflow-hidden rounded-2xl mb-10 shadow-sm border border-gray-100">
                                <Image 
                                    src={blog.featuredImage} 
                                    alt={blog.title} 
                                    width={0}
                                    height={0}
                                    sizes="100vw"
                                    style={{ width: '100%', height: 'auto' }}
                                    className="object-cover"
                                    priority
                                />
                            </div>
                        )}

                        {/* Content */}
                        <div className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-blue-600 hover:prose-a:text-blue-700 prose-img:rounded-xl">
                            <BlogContentDisplay content={(blog.content as string) || ''} />
                        </div>

                        {/* Medical Disclaimer */}
                        <div className="mt-12 pt-6 border-t border-gray-100">
                            <p className="text-xs text-gray-500 italic">
                                *This content is for informational purposes only and does not substitute for professional medical advice. All referenced materials and citations provided by the author are vetted for E-E-A-T (Experience, Expertise, Authoritativeness, and Trustworthiness) standards.
                            </p>
                        </div>

                        {/* Author Footer */}
                        <div className="mt-8">
                             <BlogAuthorFooter 
                                blogAuthor={blog.blogAuthor}
                                author={{
                                    firstName: blog.author?.firstName || null,
                                    lastName: blog.author?.lastName || null,
                                    imageUrl: blog.author?.imageUrl || null
                                }}
                                publishedAt={blog.createdAt}
                             />
                        </div>

                        {/* Reviewer Footer */}
                        {blog.reviewerProfile && (
                            <div className="mt-6">
                                <BlogReviewerFooter 
                                    reviewerProfile={blog.reviewerProfile}
                                />
                            </div>
                        )}

                        {/* Comments Section */}
                        <CommentsSection blogId={blog.id} />
                    </article>


                    {/* RIGHT COLUMN: Sidebar */}
                    <aside className="hidden lg:block space-y-10 sticky top-32 h-fit">
                        {/* Search / Newsletter Box could go here */}
                        
                        {/* Suggested Blogs */}
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-6">Suggested for you</h3>
                            <div className="flex flex-col gap-6">
                                {suggestedBlogs.map(sidebarBlog => (
                                    <Link key={sidebarBlog.id} href={`/blogs/${sidebarBlog.slug}`} className="group flex gap-4 items-start">
                                        <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                                            <Image 
                                                src={sidebarBlog.featuredImage || '/placeholder-image.jpg'} 
                                                alt={sidebarBlog.title} 
                                                fill 
                                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-bold text-gray-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2 mb-1" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                                                {sidebarBlog.title}
                                            </h4>
                                            <span className="text-xs text-gray-500">
                                                {new Date(sidebarBlog.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                                {suggestedBlogs.length === 0 && (
                                    <p className="text-sm text-gray-500">No other blogs available yet.</p>
                                )}
                            </div>
                        </div>

                        {/* Banner / Ad / CTA */}
                        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                            <h4 className="font-bold text-gray-900 mb-2">Need a better solution?</h4>
                            <p className="text-sm text-gray-600 mb-4">
                                Discover how our platform can help you manage your workflow efficiently.
                            </p>
                            <Link href="/contact" className="block w-full text-center bg-black text-white py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
                                Get Started
                            </Link>
                        </div>
                    </aside>

                </div>

                {/* BOTTOM SECTION: Stay tuned / More */}
                <div className="mt-20 pt-16 border-t border-gray-100">
                    <div className="flex justify-between items-end mb-10">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Stay tuned</h2>
                            <p className="text-gray-600">Explore more articles from our team.</p>
                        </div>
                        <Link href="/blogs" className="hidden md:flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700">
                            View all articles <ChevronRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {moreBlogs.map(bottomBlog => (
                            <Link key={bottomBlog.id} href={`/blogs/${bottomBlog.slug}`} className="group block">
                                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-gray-100 mb-4">
                                    <Image 
                                        src={bottomBlog.featuredImage || '/placeholder-image.jpg'} 
                                        alt={bottomBlog.title} 
                                        fill 
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                                <span className="inline-block text-xs font-semibold text-blue-600 mb-2">
                                    Article
                                </span>
                                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                                    {bottomBlog.title}
                                </h3>
                                <p className="text-sm text-gray-600 line-clamp-2">
                                    Read more about this topic in our detailed guide...
                                </p>
                            </Link>
                        ))}
                         {moreBlogs.length === 0 && (
                            <p className="text-sm text-gray-500 col-span-3">More articles coming soon!</p>
                        )}
                    </div>
                </div>

            </div>
            
        </main>
    );
}
