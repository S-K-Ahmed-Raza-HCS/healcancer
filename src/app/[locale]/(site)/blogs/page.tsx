import { FeaturedBlogSection, Blog } from '@/components/blog/FeaturedBlogSection';
import { RemainingBlogsList } from '@/components/blog/RemainingBlogsList';
import { Pagination } from '@/components/blog/Pagination';
import prisma from '@/lib/prisma';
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

    const FEATURED_LIMIT = 5;
    const REMAINING_LIMIT = 5;

    // 1. Get the total count of published blogs
    const totalBlogsCount = await prisma.blog.count({
        where: {
            status: 'PUBLISHED',
        },
    });

    // 2. Fetch the appropriate slice of blogs depending on the current page
    let dbBlogs: any[] = [];
    let featuredBlogs: Blog[] = [];
    let remainingBlogs: Blog[] = [];

    // Helper to map DB blog structure to component format
    const mapBlog = (blog: any): Blog => {
        return {
            id: blog.id,
            title: blog.title,
            excerpt: t('excerptFallback'),
            slug: blog.slug,
            category: t('categoryFallback'),
            featuredImage: blog.featuredImage || '/placeholder-image.jpg',
            publishedAt: blog.createdAt.toISOString(),
        };
    };

    if (page === 1) {
        // Page 1: Fetch featured layout blogs (top 5) and page 1's remaining blogs (next 5)
        const allPage1Blogs = await prisma.blog.findMany({
            where: {
                status: 'PUBLISHED',
            },
            orderBy: [
                { isFeatured: 'desc' },
                { updatedAt: 'desc' },
            ],
            take: FEATURED_LIMIT + REMAINING_LIMIT,
            include: {
                author: true,
            },
        });

        const mappedPage1Blogs = allPage1Blogs.map(mapBlog);
        featuredBlogs = mappedPage1Blogs.slice(0, FEATURED_LIMIT);
        remainingBlogs = mappedPage1Blogs.slice(FEATURED_LIMIT);
    } else {
        // Page 2+: Fetch only the remaining blogs for this page
        // Skip the top 5 (featured section) + preceding remaining pages
        const skip = FEATURED_LIMIT + (page - 1) * REMAINING_LIMIT;
        
        const dbRemainingBlogs = await prisma.blog.findMany({
            where: {
                status: 'PUBLISHED',
            },
            orderBy: [
                { isFeatured: 'desc' },
                { updatedAt: 'desc' },
            ],
            skip,
            take: REMAINING_LIMIT,
            include: {
                author: true,
            },
        });

        remainingBlogs = dbRemainingBlogs.map(mapBlog);
    }

    // 3. Compute total pages
    // N <= 10 -> totalPages = 1
    // N > 10 -> totalPages = 1 + ceil((N - 10) / 5)
    let totalPages = 1;
    if (totalBlogsCount > FEATURED_LIMIT + REMAINING_LIMIT) {
        const overflow = totalBlogsCount - (FEATURED_LIMIT + REMAINING_LIMIT);
        totalPages = 1 + Math.ceil(overflow / REMAINING_LIMIT);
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

