import Image from 'next/image';
import { Calendar } from 'lucide-react';

interface BlogAuthorFooterProps {
    author: {
        firstName: string | null;
        lastName: string | null;
        imageUrl: string | null;
    };
    publishedAt: Date;
}

export function BlogAuthorFooter({ author, publishedAt }: BlogAuthorFooterProps) {
    const authorName = `${author.firstName || ''} ${author.lastName || ''}`.trim() || 'Unknown Author';
    const authorImage = author.imageUrl;

    return (
        <div className="mt-12 p-8 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div className="relative w-20 h-20 flex-shrink-0 rounded-full overflow-hidden border-2 border-white shadow-sm">
                {authorImage ? (
                    <Image 
                        src={authorImage} 
                        alt={authorName} 
                        fill 
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-2xl font-bold">
                        {authorName.charAt(0)}
                    </div>
                )}
            </div>
            
            <div className="flex-1">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Written/Verified by
                </p>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {authorName}
                </h3>
                <div className="flex items-center justify-center sm:justify-start text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                    <span>Published on {new Date(publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
            </div>
        </div>
    );
}
