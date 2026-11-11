import type { Metadata } from 'next';

export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']> = {
    index: false,
    follow: false,
};

/**
 * Extracts and validates one or more JSON-LD objects from raw CMS structuredData,
 * handling admins pasting full <script type="application/ld+json">...</script> tags.
 */
export function parseStructuredDataBlocks(raw: string): Record<string, unknown>[] {
    if (!raw || !raw.trim()) return [];

    const scriptMatches = [...raw.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(
        (m) => m[1].trim()
    );
    const candidates = scriptMatches.length > 0 ? scriptMatches : [raw.trim()];
    const validBlocks: Record<string, unknown>[] = [];

    for (const candidate of candidates) {
        try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === 'object') {
                validBlocks.push(parsed as Record<string, unknown>);
            }
        } catch {
            // Skip malformed JSON-LD blocks rather than emitting unparsable schema to Googlebot
        }
    }

    return validBlocks;
}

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

