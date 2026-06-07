import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

interface BlogReviewerFooterProps {
    reviewerProfile: {
        id: string;
        name: string;
        image: string | null;
        description: string | null;
        occupation: string | null;
    } | null;
}

export function BlogReviewerFooter({ reviewerProfile }: BlogReviewerFooterProps) {
    if (!reviewerProfile) return null;

    return (
        <Link 
            href={`/reviewers/${reviewerProfile.id}`}
            className="mt-6 p-8 bg-emerald-50/30 rounded-2xl border border-emerald-100/80 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left hover:bg-emerald-50/60 hover:border-emerald-200 hover:shadow-sm transition-all duration-200 cursor-pointer block"
        >
            <div className="relative w-20 h-20 flex-shrink-0 rounded-full overflow-hidden border-2 border-white shadow-sm bg-slate-50">
                {reviewerProfile.image ? (
                    <Image 
                        src={reviewerProfile.image} 
                        alt={reviewerProfile.name} 
                        fill 
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl font-bold">
                        {reviewerProfile.name.charAt(0)}
                    </div>
                )}
            </div>
            
            <div className="flex-1">
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center justify-center sm:justify-start gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    Medically Reviewed by
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 mb-2 justify-center sm:justify-start">
                    <h3 className="text-xl font-bold text-gray-900">
                        {reviewerProfile.name}
                    </h3>
                    {reviewerProfile.occupation && (
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-2.5 py-0.5 rounded-full self-center sm:self-auto">
                            {reviewerProfile.occupation}
                        </span>
                    )}
                </div>
                {reviewerProfile.description && (
                    <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                        {reviewerProfile.description}
                    </p>
                )}
            </div>
        </Link>
    );
}
