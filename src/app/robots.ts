import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/dashboard/', '/api/', '/doctor/', '/nurse/', '/lab/', '/staff/', '/auth/'],
        },
        sitemap: 'https://healcancersupport.com/sitemap.xml',
    }
}
