'use client';

import { RichTextEditor } from '@/components/RichTextEditor';

interface BlogContentDisplayProps {
    content: any;
}

export function BlogContentDisplay({ content }: BlogContentDisplayProps) {
    const rawContent = typeof content === 'object' && content !== null && 'text' in content
        ? (content as { text: string }).text
        : (typeof content === 'string' ? content : (content ? JSON.stringify(content) : ''));

    return (
        <RichTextEditor 
            content={rawContent} 
            onChange={() => {}} 
            editable={false} 
        />
    );
}
