'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthorsManager } from '@/components/blog/AuthorsManager';
import { ReviewersManager } from '@/components/blog/ReviewersManager';
import { User, ShieldCheck, Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';

function ContributorsContent() {
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState<'authors' | 'reviewers'>('authors');
    const [refreshKey, setRefreshKey] = useState(0);
    const [importing, setImporting] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab === 'authors' || tab === 'reviewers') {
            setActiveTab(tab);
        }
    }, [searchParams]);

    const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        setNotification(null);

        const formData = new FormData();
        formData.append('file', file);

        const endpoint = activeTab === 'authors' ? '/api/authors/import' : '/api/reviewers/import';

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                body: formData,
            });

            let data: any = {};
            const text = await res.text();
            try {
                data = JSON.parse(text);
            } catch {
                data = { error: text || 'Server returned an invalid response.' };
            }

            if (res.ok && data.success) {
                setNotification({
                    type: 'success',
                    message: data.message || `Successfully imported ${data.count} ${activeTab}!`,
                });
                setRefreshKey(prev => prev + 1);
            } else {
                setNotification({
                    type: 'error',
                    message: data.error || `Failed to import ${activeTab} CSV.`,
                });
            }
        } catch (err: any) {
            setNotification({
                type: 'error',
                message: err.message || 'An error occurred while uploading CSV.',
            });
        } finally {
            setImporting(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const exportUrl = activeTab === 'authors' ? '/api/authors/export' : '/api/reviewers/export';
    const exportFilename = activeTab === 'authors' ? 'authors.csv' : 'reviewers.csv';
    const tabLabel = activeTab === 'authors' ? 'Authors' : 'Reviewers';

    return (
        <div className="container mx-auto py-6 md:py-10 space-y-8 px-4 md:px-0 max-w-5xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Manage Contributors</h2>
                    <p className="text-slate-600 mt-1">Manage the authors who write articles and the medical reviewers who verify content.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    {/* Export Tab CSV */}
                    <a href={exportUrl} download={exportFilename}>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 h-10 px-4 transition-colors shadow-sm"
                        >
                            <Download className="mr-2 h-4 w-4" />
                            Export {tabLabel} CSV
                        </button>
                    </a>

                    {/* Import Tab CSV */}
                    <label className="cursor-pointer inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 h-10 px-4 transition-colors shadow-sm">
                        <Upload className="mr-2 h-4 w-4" />
                        {importing ? 'Importing...' : `Import ${tabLabel} CSV`}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv"
                            className="hidden"
                            disabled={importing}
                            onChange={handleImportCsv}
                        />
                    </label>
                </div>
            </div>

            {/* Notification Banner */}
            {notification && (
                <div
                    className={`flex items-center gap-3 p-4 rounded-xl text-sm font-medium ${
                        notification.type === 'success'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                >
                    {notification.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    ) : (
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    )}
                    <span>{notification.message}</span>
                    <button
                        onClick={() => setNotification(null)}
                        className="ml-auto text-xs underline opacity-75 hover:opacity-100"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Premium Top Tabs */}
            <div className="flex border-b border-slate-200">
                <button
                    onClick={() => {
                        setActiveTab('authors');
                        setNotification(null);
                    }}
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
                    onClick={() => {
                        setActiveTab('reviewers');
                        setNotification(null);
                    }}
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
            <div className="mt-4" key={refreshKey}>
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
