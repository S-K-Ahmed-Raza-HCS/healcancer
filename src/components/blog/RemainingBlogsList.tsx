import Link from 'next/link';
import Image from 'next/image';
import { Calendar, ArrowRight } from 'lucide-react';
import { Blog } from './FeaturedBlogSection';

interface RemainingBlogsListProps {
    blogs: Blog[];
}

export function RemainingBlogsList({ blogs }: RemainingBlogsListProps) {
    if (!blogs || blogs.length === 0) return null;

    return (
        <div className="w-full max-w-[1200px] mx-auto px-6 pb-12">
            {/* Section Header */}
            <div className="border-t border-gray-100 pt-12 mb-8">
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">
                    More Articles
                </h3>
                <p className="text-sm text-gray-500">
                    Explore our latest publications and insights.
                </p>
            </div>

            {/* List of cards */}
            <div className="space-y-8">
                {blogs.map((blog) => (
                    <Link
                        key={blog.id}
                        href={`/blogs/${blog.slug}`}
                        className="group block bg-white border border-gray-100 hover:border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-gray-100/50 transition-all duration-300"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6 p-6">
                            {/* Image Container */}
                            <div className="relative aspect-video md:aspect-auto md:h-[180px] w-full overflow-hidden rounded-xl bg-gray-50">
                                <Image
                                    src={blog.featuredImage}
                                    alt={blog.featuredImageAlt || blog.title}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 768px) 100vw, 280px"
                                />
                            </div>

                            {/* Content Details */}
                            <div className="flex flex-col justify-between py-1">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <span className="inline-block bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                                            {blog.category}
                                        </span>
                                        <span className="flex items-center text-xs text-gray-400 gap-1">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {new Date(blog.publishedAt).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>

                                    <h4 className="text-xl md:text-22px font-bold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight" style={{ fontFamily: 'var(--font-playfair-display)' }}>
                                        {blog.title}
                                    </h4>

                                    <p className="text-gray-600 text-sm md:text-base line-clamp-2 leading-relaxed">
                                        {blog.excerpt}
                                    </p>
                                </div>

                                <div className="flex items-center text-blue-600 font-semibold text-sm pt-4 md:pt-0">
                                    Read Article 
                                    <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
