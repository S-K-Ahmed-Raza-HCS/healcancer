import { FeaturedBlogSection, Blog } from '@/components/blog/FeaturedBlogSection';
import { RemainingBlogsList } from '@/components/blog/RemainingBlogsList';
import { Pagination } from '@/components/blog/Pagination';
import { getTranslations } from 'next-intl/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Blogs.Metadata' });
    return {
        title: t('title'),
        description: t('description'),
    };
}

interface PageProps {
    params: Promise<{ locale: string }>;
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function BlogsPage({ params, searchParams }: PageProps) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Blogs' });
    const resolvedSearchParams = await searchParams;
    const page = resolvedSearchParams?.page ? Number(resolvedSearchParams.page) : 1;

    const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || "http://127.0.0.1:8080";
    
    let totalBlogsCount = 0;
    let totalPages = 1;
    let featuredBlogs: Blog[] = [];
    let remainingBlogs: Blog[] = [];

    // Helper to map API blog structure to component format
    const mapBlog = (blog: any): Blog => {
        return {
            id: blog.id,
            title: blog.title,
            excerpt: blog.directSummary || 'Read more about this clinical topic.',
            slug: blog.slug,
            category: 'Oncology',
            featuredImage: blog.featuredImage || '/placeholder-image.jpg',
            publishedAt: typeof blog.createdAt === 'string' ? blog.createdAt : new Date(blog.createdAt).toISOString(),
        };
    };

    try {
        const res = await fetch(`${goBackendUrl}/api/blogs/public?page=${page}`, {
            cache: 'no-store',
        });
        if (res.ok) {
            const data = await res.json();
            totalBlogsCount = data.totalCount || 0;
            totalPages = data.totalPages || 1;
            if (data.featuredBlogs && Array.isArray(data.featuredBlogs)) {
                featuredBlogs = data.featuredBlogs.map(mapBlog);
            }
            if (data.remainingBlogs && Array.isArray(data.remainingBlogs)) {
                remainingBlogs = data.remainingBlogs.map(mapBlog);
            }
        }
    } catch (e) {
        console.error('Failed to fetch public blogs from Go API:', e);
    }

    return (
        <main className="min-h-screen bg-white pb-20">
            <div className="pt-16">
                {/* On page 1, show the FeaturedBlogSection */}
                {page === 1 && featuredBlogs.length > 0 && (
                    <FeaturedBlogSection blogs={featuredBlogs} />
                )}

                {/* If page > 1, show a simple elegant page header */}
                {page > 1 && (
                    <div className="max-w-[1200px] mx-auto px-6 py-12">
                        <h2 className="text-4xl font-bold text-gray-900 tracking-tight leading-tight mb-2">
                            {t('pageHeaderTitle', { page })}
                        </h2>
                        <p className="text-lg text-gray-500 max-w-[640px] leading-relaxed">
                            {t('pageHeaderDesc')}
                        </p>
                    </div>
                )}

                {/* Show the remaining list of blogs for the page */}
                {remainingBlogs.length > 0 ? (
                    <RemainingBlogsList blogs={remainingBlogs} />
                ) : (
                    page > 1 && (
                        <div className="flex items-center justify-center h-[30vh] text-gray-500">
                            {t('noMoreBlogs')}
                        </div>
                    )
                )}

                {/* Fallback when absolutely no blogs are published */}
                {totalBlogsCount === 0 && (
                    <div className="flex items-center justify-center h-[50vh] text-gray-500">
                        {t('noBlogsFound')}
                    </div>
                )}

                {/* Pagination (visible when there are multiple pages) */}
                <Pagination currentPage={page} totalPages={totalPages} />
            </div>
        </main>
    );
}

