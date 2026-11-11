import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://healcancersupport.com'

    // 1. Define your static marketing pages
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/blogs`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/about-us/about-company`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about-us/our-team`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about-us/our-team/rita-shah`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${baseUrl}/services`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/services/cancer-navigation`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/onco-second-opinion-engine`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/continuum-care`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/onco-nutrition`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pricing`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/risk-check`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/privacy-policy`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
    ]

    // 2. Fetch all published blogs dynamically from Go backend API
    let blogPages: MetadataRoute.Sitemap = []
    try {
        const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || 'http://127.0.0.1:8080'
        const res = await fetch(`${goBackendUrl}/api/blogs/public?page=1&limit=1000`, {
            cache: 'no-store',
        })

        if (res.ok) {
            const data = await res.json()
            const allBlogs = [
                ...(data.featuredBlogs || []),
                ...(data.remainingBlogs || []),
            ]
            blogPages = allBlogs.map((blog: any) => ({
                url: `${baseUrl}/blogs/${blog.slug}`,
                lastModified: new Date(blog.updatedAt || blog.createdAt),
                changeFrequency: 'weekly',
                priority: 0.8,
            }))
        }
    } catch (error) {
        console.error('Error generating dynamic sitemap routes:', error)
    }

    // 3. Combine static and dynamic pages
    return [...staticPages, ...blogPages]
}
