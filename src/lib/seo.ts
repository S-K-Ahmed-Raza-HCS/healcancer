import type { Metadata } from 'next';

export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']> = {
    index: false,
    follow: false,
};

/**
 * Builds canonical and hreflang alternates for localized routes where English is served at root `/`.
 */
export function buildLocaleAlternates(locale: string, path: string): NonNullable<Metadata['alternates']> {
    const normalizedPath = path === '/' ? '' : (path.startsWith('/') ? path : `/${path}`);
    const canonical = locale === 'en' ? (normalizedPath || '/') : `/${locale}${normalizedPath}`;

    return {
        canonical,
        languages: {
            'en': normalizedPath || '/',
            'hi': `/hi${normalizedPath}`,
            'or': `/or${normalizedPath}`,
            'x-default': normalizedPath || '/',
        },
    };
}

