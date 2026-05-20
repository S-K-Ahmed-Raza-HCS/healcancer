import Image from 'next/image';
import { Calendar } from 'lucide-react';

interface BlogAuthorFooterProps {
    blogAuthor?: {
        id: string;
        name: string;
        image: string | null;
        description: string | null;
        occupation: string | null;
        position: string | null;
    } | null;
    author: {
        firstName: string | null;
        lastName: string | null;
        imageUrl: string | null;
    };
    publishedAt: Date;
}

export function BlogAuthorFooter({ blogAuthor, author, publishedAt }: BlogAuthorFooterProps) {
    const authorName = blogAuthor ? blogAuthor.name : `${author.firstName || ''} ${author.lastName || ''}`.trim() || 'Unknown Author';
    const authorImage = blogAuthor ? blogAuthor.image : author.imageUrl;
    const description = blogAuthor ? blogAuthor.description : "Medical contributor at Heal Cancer.";
    const occupation = blogAuthor ? blogAuthor.occupation : null;
    const position = blogAuthor ? blogAuthor.position : null;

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
                    <div className="w-full h-full bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-bold">
                        {authorName.charAt(0)}
                    </div>
                )}
            </div>
            
            <div className="flex-1">
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                    Written/Verified by
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 mb-2 justify-center sm:justify-start">
                    <h3 className="text-xl font-bold text-gray-900">
                        {authorName}
                    </h3>
                    {(occupation || position) && (
                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full self-center sm:self-auto">
                            {occupation || position}
                        </span>
                    )}
                </div>
                {description && (
                    <p className="text-sm text-gray-600 mb-4 leading-relaxed max-w-2xl">
                        {description}
                    </p>
                )}
                <div className="flex items-center justify-center sm:justify-start text-xs text-gray-500">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                    <span>Published on {new Date(publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
            </div>
        </div>
    );
}
