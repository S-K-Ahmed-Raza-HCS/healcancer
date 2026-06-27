import { MetadataRoute } from 'next'
import prisma from '@/lib/prisma'
import { BlogStatus } from '@prisma/client'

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
            url: `${baseUrl}/healthcare-providers`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/for-individuals`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
    ]

    // 2. Fetch all published blogs from your database dynamically
    let blogPages: MetadataRoute.Sitemap = []
    try {
        const blogs = await prisma.blog.findMany({
            where: {
                status: BlogStatus.PUBLISHED,
            },
            select: {
                slug: true,
                updatedAt: true,
            },
        })

        blogPages = blogs.map((blog) => ({
            url: `${baseUrl}/blogs/${blog.slug}`,
            lastModified: blog.updatedAt,
            changeFrequency: 'weekly',
            priority: 0.8,
        }))
    } catch (error) {
        console.error('Error generating dynamic sitemap routes:', error)
    }

    // 3. Combine static and dynamic pages
    return [...staticPages, ...blogPages]
}
