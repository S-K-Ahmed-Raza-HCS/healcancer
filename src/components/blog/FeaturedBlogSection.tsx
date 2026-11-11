import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Blog {
    id: string;
    title: string;
    excerpt: string;
    slug: string;
    category: string;
    featuredImage: string;
    featuredImageAlt?: string | null;
    publishedAt: string;
}

interface FeaturedBlogSectionProps {
    blogs: Blog[];
}

export function FeaturedBlogSection({ blogs }: FeaturedBlogSectionProps) {
    if (!blogs || blogs.length === 0) {
        return null; // Or return a skeleton/empty state
    }

    const featuredBlog = blogs[0];
    const secondaryBlogs = blogs.slice(1, 5); // Take next 4 blogs

    return (
        <section className="w-full py-12 md:py-20 px-6 bg-white">
            <div className="max-w-[1200px] mx-auto">
                {/* Header */}
                <div className="mb-12 md:mb-16">
                    <h1 className="text-4xl md:text-[56px] font-bold text-gray-900 tracking-tight leading-tight mb-4">
                        Heal Cancer Blog
                    </h1>
                    <p className="text-lg text-gray-600 max-w-[640px] leading-relaxed">
                        Evidence-based cancer care guides, second opinion insights, and practical resources reviewed by oncology specialists for patients and families.
                    </p>
                </div>

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-12">
                    
                    {/* Featured Column (Left) */}
                    <Link href={`/blogs/${featuredBlog.slug}`} className="group block">
                        <div className="flex flex-col h-full space-y-4">
                            <div className="relative aspect-video w-full overflow-hidden rounded-[20px]">
                                <Image
                                    src={featuredBlog.featuredImage}
                                    alt={featuredBlog.featuredImageAlt || featuredBlog.title}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 768px) 100vw, 66vw"
                                />
                            </div>
                            <div className="space-y-3 pt-2">
                                <span className="inline-block bg-gray-100 text-gray-700 text-xs font-semibold px-3 py-1 rounded-full">
                                    {featuredBlog.category}
                                </span>
                                <h3 className="text-2xl md:text-[28px] font-bold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                                    {featuredBlog.title}
                                </h3>
                                <p className="text-base text-gray-600 line-clamp-3">
                                    {featuredBlog.excerpt}
                                </p>
                            </div>
                        </div>
                    </Link>

                    {/* Secondary Column (Right) */}
                    <div className="flex flex-col h-full divide-y divide-gray-200">
                        {secondaryBlogs.map((blog) => (
                            <Link 
                                key={blog.id} 
                                href={`/blogs/${blog.slug}`} 
                                className="group flex items-start gap-4 py-6 first:pt-0 last:pb-0 hover:bg-gray-50/50 rounded-lg transition-colors px-2 -mx-2"
                            >
                                <div className="relative w-[80px] h-[80px] flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                    <Image
                                        src={blog.featuredImage}
                                        alt={blog.featuredImageAlt || blog.title}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                        sizes="80px"
                                    />
                                </div>
                                <div className="flex flex-col space-y-2">
                                    <h4 className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                                        {blog.title}
                                    </h4>
                                    <div className="flex items-center gap-2">
                                        <span className="inline-block bg-gray-100 text-gray-600 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                                            {blog.category}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                </div>
            </div>
        </section>
    );
}
