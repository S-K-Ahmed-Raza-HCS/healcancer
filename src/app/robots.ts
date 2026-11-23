import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/dashboard/',
                '/api/',
                '/login',
                '/pricing',
                '/doctor/',
                '/nurse/',
                '/lab/',
                '/staff/',
                '/auth/',
                '/patient/',
                '/regional/',
                '/patient-centric/',
                '/_next/',
                '/*?*favicon*',
                '/*.woff2$',
            ],
        },
        sitemap: 'https://healcancersupport.com/sitemap.xml',
    }
}

