'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthorsManager } from '@/components/blog/AuthorsManager';
import { ReviewersManager } from '@/components/blog/ReviewersManager';
import { User, ShieldCheck } from 'lucide-react';

function ContributorsContent() {
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState<'authors' | 'reviewers'>('authors');

    useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab === 'authors' || tab === 'reviewers') {
            setActiveTab(tab);
        }
    }, [searchParams]);

    return (
        <div className="container mx-auto py-6 md:py-10 space-y-8 px-4 md:px-0 max-w-5xl">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Manage Contributors</h2>
                <p className="text-slate-600 mt-1">Manage the authors who write articles and the medical reviewers who verify the content.</p>
            </div>

            {/* Premium Top Tabs */}
            <div className="flex border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('authors')}
                    className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-all -mb-[2px] ${
                        activeTab === 'authors'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                    }`}
                >
                    <User className="w-4 h-4" />
                    Authors
                </button>
                <button
                    onClick={() => setActiveTab('reviewers')}
                    className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-all -mb-[2px] ${
                        activeTab === 'reviewers'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                    }`}
                >
                    <ShieldCheck className="w-4 h-4" />
                    Medical Reviewers
                </button>
            </div>

            {/* Tab Panels */}
            <div className="mt-4">
                {activeTab === 'authors' ? (
                    <AuthorsManager />
                ) : (
                    <ReviewersManager />
                )}
            </div>
        </div>
    );
}

export default function ContributorsPage() {
    return (
        <Suspense fallback={<div className="flex justify-center p-12 text-slate-500">Loading...</div>}>
            <ContributorsContent />
        </Suspense>
    );
}
