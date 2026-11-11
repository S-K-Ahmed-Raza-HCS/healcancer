interface BlogContentDisplayProps {
    content: unknown;
}

const INTERNAL_HREF_RE = /^https?:\/\/(?:www\.)?healcancersupport\.com(?:\/en)?(\/.*)?$/i;

function normalizeAnchorTag(tag: string): string {
    const hrefMatch = tag.match(/\bhref\s*=\s*(["'])([^"']*)\1/i);
    if (!hrefMatch) return tag;

    const quote = hrefMatch[1];
    const rawHref = hrefMatch[2].trim();
    const internalMatch = rawHref.match(INTERNAL_HREF_RE);
    const isRelativeInternal = rawHref.startsWith('/') && !rawHref.startsWith('//');

    if (!internalMatch && !isRelativeInternal) {
        return tag;
    }

    let updated = tag;
    if (internalMatch) {
        const cleanPath = internalMatch[1] || '/';
        updated = updated.replace(
            /\bhref\s*=\s*(["'])([^"']*)\1/i,
            `href=${quote}https://healcancersupport.com${cleanPath}${quote}`
        );
    }

    // Internal links should not block crawler discovery or equity with nofollow
    updated = updated.replace(/\brel\s*=\s*(["'])([^"']*)\1/i, (_m, rq, relVal: string) => {
        const tokens = relVal
            .split(/\s+/)
            .filter((token) => token && token.toLowerCase() !== 'nofollow');
        return tokens.length > 0 ? `rel=${rq}${tokens.join(' ')}${rq}` : '';
    });

    return updated;
}

function normalizeBlogHtml(html: string): string {
    return html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/<h1(\b[^>]*)>/gi, '<h2$1>')
        .replace(/<\/h1>/gi, '</h2>')
        .replace(/<a\b[^>]*>/gi, normalizeAnchorTag);
}

/** Server-rendered blog body display so crawlers receive full article HTML before hydration. */
export function BlogContentDisplay({ content }: BlogContentDisplayProps) {
    const rawContent = typeof content === 'object' && content !== null && 'text' in content
        ? String((content as { text: unknown }).text ?? '')
        : (typeof content === 'string' ? content : (content ? JSON.stringify(content) : ''));

    if (!rawContent.trim()) {
        return null;
    }

    const html = normalizeBlogHtml(rawContent);

    return (
        <div
            className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none bg-white prose-headings:font-bold prose-h2:text-3xl prose-a:text-blue-600 prose-img:rounded-lg"
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
