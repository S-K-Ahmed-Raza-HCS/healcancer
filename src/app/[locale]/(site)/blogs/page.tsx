import { FeaturedBlogSection, Blog } from '@/components/blog/FeaturedBlogSection';
import { RemainingBlogsList } from '@/components/blog/RemainingBlogsList';
import { Pagination } from '@/components/blog/Pagination';
import { getTranslations } from 'next-intl/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Blogs.Metadata' });
    const isDefault = locale === 'en';
    return {
        title: t('title'),
        description: t('description'),
        alternates: {
            canonical: isDefault ? '/blogs' : `/${locale}/blogs`,
            languages: {
                'en': '/blogs',
                'hi': '/hi/blogs',
                'or': '/or/blogs',
                'x-default': '/blogs',
            }
        },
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
            featuredImageAlt: blog.featuredImageAlt || null,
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
                    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-6 border-b border-gray-100 mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                            Articles – Page {page}
                        </h1>
                    </div>
                )}

                {/* Remaining / Regular Blogs List */}
                {remainingBlogs.length > 0 ? (
                    <RemainingBlogsList blogs={remainingBlogs} />
                ) : (
                    page > 1 && (
                        <div className="max-w-[1200px] mx-auto px-6 py-12 text-center text-gray-500">
                            No articles found on this page.
                        </div>
                    )
                )}

                {/* If no blogs at all */}
                {featuredBlogs.length === 0 && remainingBlogs.length === 0 && (
                    <div className="max-w-[1200px] mx-auto px-6 py-20 text-center">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-2">No articles published yet</h2>
                        <p className="text-gray-500">Check back soon for latest insights and updates.</p>
                    </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="mt-8">
                        <Pagination currentPage={page} totalPages={totalPages} />
                    </div>
                )}
            </div>
        </main>
    );
}
