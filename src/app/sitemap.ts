import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://healcancersupport.com'
    const now = new Date()

    // 1. Static public marketing, educational, and service pages
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: now,
            changeFrequency: 'daily',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/blogs`,
            lastModified: now,
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/onco-second-opinion-engine`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/continuum-care`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/services`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.85,
        },
        {
            url: `${baseUrl}/services/cancer-navigation`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.85,
        },
        {
            url: `${baseUrl}/pricing`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.85,
        },
        {
            url: `${baseUrl}/for-individuals`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/healthcare-providers`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/patient-journey`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/onco-nutrition`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about-us/about-company`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about-us/our-team`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about-us/our-team/rita-shah`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/risk-check`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/sakhi-care`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/privacy-policy`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.5,
        },
    ]

    const goBackendUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || 'http://127.0.0.1:8080'

    // 2. Fetch all published blogs dynamically from Go backend API
    let blogPages: MetadataRoute.Sitemap = []
    try {
        const res = await fetch(`${goBackendUrl}/api/blogs/public?page=1&limit=1000`, {
            cache: 'no-store',
        })

        if (res.ok) {
            const data = await res.json()
            const allBlogs = [
                ...(data.featuredBlogs || []),
                ...(data.remainingBlogs || []),
            ]
            blogPages = allBlogs
                .filter((blog: any) => blog && blog.slug)
                .map((blog: any) => ({
                    url: `${baseUrl}/blogs/${blog.slug}`,
                    lastModified: new Date(blog.updatedAt || blog.createdAt || now),
                    changeFrequency: 'weekly' as const,
                    priority: 0.8,
                }))
        }
    } catch (error) {
        console.error('Error generating dynamic blog sitemap routes:', error)
    }

    // 3. Fetch all verified medical reviewers (E-E-A-T doctor profiles)
    let reviewerPages: MetadataRoute.Sitemap = []
    try {
        const res = await fetch(`${goBackendUrl}/api/reviewers/profile`, {
            cache: 'no-store',
        })

        if (res.ok) {
            const reviewers = await res.json()
            if (Array.isArray(reviewers)) {
                reviewerPages = reviewers
                    .filter((rev: any) => rev && rev.id)
                    .map((rev: any) => ({
                        url: `${baseUrl}/reviewers/${rev.id}`,
                        lastModified: now,
                        changeFrequency: 'monthly' as const,
                        priority: 0.7,
                    }))
            }
        }
    } catch (error) {
        console.error('Error generating dynamic reviewer sitemap routes:', error)
    }

    // 4. Combine all public crawlable URLs
    return [...staticPages, ...blogPages, ...reviewerPages]
}
