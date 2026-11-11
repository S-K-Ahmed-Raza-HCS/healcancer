import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { BlogContentDisplay } from '@/components/blog/BlogContentDisplay';
import { BlogAuthorFooter } from '@/components/blog/BlogAuthorFooter';
import { BlogReviewerFooter } from '@/components/blog/BlogReviewerFooter';
import { CommentsSection } from '@/components/blog/CommentsSection';
import { Metadata } from 'next';
import { ArrowLeft, Calendar, Clock, ChevronRight, ShieldCheck } from 'lucide-react';
import BlogSchema from '@/components/SEO/BlogSchema';
import { parseStructuredDataBlocks } from '@/lib/seo';

interface Props {
    params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug, locale } = await params;
    const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || "http://127.0.0.1:8080";

    try {
        const res = await fetch(`${goBackendUrl}/api/blogs/slug/${slug}`, {
            cache: 'no-store',
        });
        if (!res.ok) return { title: 'Blog Not Found' };

        const data = await res.json();
        const blog = data.blog;
        if (!blog) return { title: 'Blog Not Found' };

        const title = blog.seoTitle || blog.title;
        const description = blog.seoDescription || `Read ${blog.title} on our blog.`;
        const keywords = blog.seoKeywords || undefined;

        return {
            title,
            description,
            keywords,
            alternates: {
                canonical: locale === 'en' ? `/blogs/${slug}` : `/${locale}/blogs/${slug}`,
                languages: {
                    'en': `/blogs/${slug}`,
                    'hi': `/hi/blogs/${slug}`,
                    'or': `/or/blogs/${slug}`,
                    'x-default': `/blogs/${slug}`,
                }
            },
            openGraph: {
                title,
                description,
                type: 'article',
                images: blog.featuredImage ? [blog.featuredImage] : [],
            },
        };
    } catch {
        return { title: 'Blog Not Found' };
    }
}

export default async function PublicBlogPage({ params }: Props) {
    const { slug } = await params;
    const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || "http://127.0.0.1:8080";

    let blogData: any = null;
    try {
        const res = await fetch(`${goBackendUrl}/api/blogs/slug/${slug}`, {
            cache: 'no-store',
        });
        if (res.ok) {
            blogData = await res.json();
        }
    } catch (e) {
        console.error('Failed to fetch blog by slug from Go API:', e);
    }

    if (!blogData || !blogData.blog) {
        notFound();
    }

    const blog = blogData.blog;
    const suggestedBlogs: any[] = blogData.suggestedBlogs || [];
    const moreBlogs: any[] = blogData.moreBlogs || [];

    const authorName = blog.blogAuthor ? blog.blogAuthor.name : `${blog.author?.firstName || ''} ${blog.author?.lastName || ''}`.trim() || 'Heal Cancer Contributor';
    const authorTitle = blog.blogAuthor ? (blog.blogAuthor.occupation || blog.blogAuthor.position || 'Medical Contributor') : 'Medical Contributor';

    const blogSchemaData = {
        title: blog.seoTitle || blog.title,
        description: blog.seoDescription || `Read ${blog.title} on our blog.`,
        publishDate: new Date(blog.createdAt).toISOString(),
        modifiedDate: new Date(blog.updatedAt || blog.createdAt).toISOString(),
        authorName,
        authorTitle,
        imageUrl: blog.featuredImage || undefined,
        url: `https://healcancersupport.com/blogs/${blog.slug}`,
    };

    const customStructuredDataBlocks = typeof blog.structuredData === 'string'
        ? parseStructuredDataBlocks(blog.structuredData)
        : [];

    return (
        <main className="min-h-screen bg-white font-sans text-gray-900">
            <BlogSchema blog={blogSchemaData} />
            {customStructuredDataBlocks.map((schemaObj, idx) => (
                <script
                    key={idx}
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
                />
            ))}
            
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
                            
                            <div className="flex flex-col gap-6 pt-6 border-t border-gray-100 mt-6">
                                {/* Reviewer Section (Top) */}
                                {((blog.reviewerProfile && blog.reviewerProfile.name) || (blog.reviewer && blog.reviewer.firstName)) && (
                                    <div className="flex items-start sm:items-center gap-4">
                                        <div className="relative w-12 h-12 flex-shrink-0 rounded-full overflow-hidden shadow-sm bg-slate-50 border border-emerald-100">
                                            {blog.reviewerProfile?.image ? (
                                                <img src={blog.reviewerProfile.image} alt={blog.reviewerProfile.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg font-bold">
                                                    {blog.reviewerProfile?.name?.charAt(0) || blog.reviewer?.firstName?.charAt(0) || '🩺'}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1 mb-0.5">
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                Medically Reviewed By
                                            </p>
                                            <p className="font-semibold text-sm text-gray-900 flex items-center flex-wrap gap-1.5">
                                                {blog.reviewerProfile ? blog.reviewerProfile.name : `Dr. ${blog.reviewer?.firstName} ${blog.reviewer?.lastName}`}
                                                {(blog.reviewerProfile?.occupation || blog.reviewer?.qualification) && (
                                                    <span className="text-[13px] font-normal text-gray-500">
                                                        • {blog.reviewerProfile?.occupation || blog.reviewer?.qualification}
                                                    </span>
                                                )}
                                            </p>
                                            <div className="flex items-center text-xs text-gray-500 mt-1">
                                                Verified: {new Date(blog.updatedAt || blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Author Section (Bottom) */}
                                <div className="flex items-start sm:items-center gap-4 pb-2">
                                    <div className="relative w-12 h-12 flex-shrink-0 rounded-full overflow-hidden shadow-sm bg-slate-50 border border-gray-100">
                                        {blog.blogAuthor?.image ? (
                                            <img src={blog.blogAuthor.image} alt={blog.blogAuthor.name} className="w-full h-full object-cover" />
                                        ) : blog.author?.imageUrl ? (
                                            <img src={blog.author.imageUrl} alt={blog.author.firstName || 'Author'} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-blue-50 text-blue-600 flex items-center justify-center text-lg font-bold">
                                                {blog.blogAuthor?.name?.charAt(0) || blog.author?.firstName?.charAt(0) || 'A'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-0.5">
                                            Written By
                                        </p>
                                        <p className="font-semibold text-sm text-gray-900 flex items-center flex-wrap gap-1.5">
                                            {blog.blogAuthor ? blog.blogAuthor.name : `${blog.author?.firstName || ''} ${blog.author?.lastName || ''}`}
                                            {(blog.blogAuthor?.occupation || blog.blogAuthor?.position) && (
                                                <span className="text-[13px] font-normal text-gray-500">
                                                    • {blog.blogAuthor.occupation || blog.blogAuthor.position}
                                                </span>
                                            )}
                                        </p>
                                        <div className="flex flex-wrap items-center text-xs text-gray-500 gap-3 mt-1">
                                            <span className="flex items-center">
                                                <Calendar className="w-3.5 h-3.5 mr-1" />
                                                {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </span>
                                            <span className="flex items-center">
                                                <Clock className="w-3.5 h-3.5 mr-1" />
                                                5 min read
                                            </span>
                                        </div>
                                    </div>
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
                                    alt={blog.featuredImageAlt || blog.title} 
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

                        {/* Reviewer Footer */}
                        {blog.reviewerProfile && (
                            <div className="mt-8">
                                <BlogReviewerFooter 
                                    reviewerProfile={blog.reviewerProfile}
                                />
                            </div>
                        )}

                        {/* Author Footer */}
                        <div className="mt-6">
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

                        {/* Comments Section */}
                        <CommentsSection blogId={blog.id} />
                    </article>

                    {/* RIGHT COLUMN: Sidebar */}
                    <aside className="hidden lg:block space-y-10 sticky top-32 h-fit">
                        {/* Suggested Blogs */}
                        {suggestedBlogs.length > 0 && (
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Suggested for you</h3>
                                <div className="flex flex-col gap-6">
                                    {suggestedBlogs.map(sidebarBlog => (
                                        <Link key={sidebarBlog.id} href={`/blogs/${sidebarBlog.slug}`} className="group flex gap-4 items-start">
                                            <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                                                <Image 
                                                    src={sidebarBlog.featuredImage || '/placeholder-image.jpg'} 
                                                    alt={sidebarBlog.featuredImageAlt || sidebarBlog.title} 
                                                    fill 
                                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-1">
                                                    {sidebarBlog.title}
                                                </h4>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(sidebarBlog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* More Blogs */}
                        {moreBlogs.length > 0 && (
                            <div className="pt-6 border-t border-gray-100">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">More Articles</h3>
                                <div className="flex flex-col gap-6">
                                    {moreBlogs.map(bottomBlog => (
                                        <Link key={bottomBlog.id} href={`/blogs/${bottomBlog.slug}`} className="group flex gap-4 items-start">
                                            <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                                                <Image 
                                                    src={bottomBlog.featuredImage || '/placeholder-image.jpg'} 
                                                    alt={bottomBlog.featuredImageAlt || bottomBlog.title} 
                                                    fill 
                                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-1">
                                                    {bottomBlog.title}
                                                </h4>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(bottomBlog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </aside>

                </div>
            </div>
        </main>
    );
}
