'use client';

import { RichTextEditor } from '@/components/RichTextEditor';

interface BlogContentDisplayProps {
    content: string;
}

export function BlogContentDisplay({ content }: BlogContentDisplayProps) {
    return (
        <RichTextEditor 
            content={content} 
            onChange={() => {}} 
            editable={false} 
        />
    );
}
