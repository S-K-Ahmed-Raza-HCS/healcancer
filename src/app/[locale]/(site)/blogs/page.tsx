import { FeaturedBlogSection, Blog } from '@/components/blog/FeaturedBlogSection';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
    // Fetch published blogs from the database
    const dbBlogs = await prisma.blog.findMany({
        where: {
            status: 'PUBLISHED',
        },
        orderBy: [
            { isFeatured: 'desc' },
            { updatedAt: 'desc' },
        ],
        take: 5, 
        include: {
            author: true
        }
    });

    // Map database blogs to the component's expected format
    const blogs: Blog[] = dbBlogs.map(blog => {
      // Helper to extract text from simple JSON or provide fallback
      const excerpt = "Click to read more about this article...";

      return {
        id: blog.id,
        title: blog.title,
        excerpt: excerpt, 
        slug: blog.slug,
        category: 'General', 
        featuredImage: blog.featuredImage || '/placeholder-image.jpg', 
        publishedAt: blog.createdAt.toISOString(),
      };
    });

    // The static blog "does-sugar-feed-cancer" is now managed via the database 
    // and fetched alongside other blogs.

    return (
        <main className="min-h-screen bg-white">
            {/* Removed console.log to fix TS error */}
            <div className=""> {/* Add padding top to account for fixed navbar if needed, or just spacing */}
                {blogs.length > 0 ? (
                    <FeaturedBlogSection blogs={blogs} />
                ) : (
                    <div className="flex items-center justify-center h-[50vh] text-gray-500">
                        No published blogs found.
                    </div>
                )}
            </div>
        </main>
    );
}
