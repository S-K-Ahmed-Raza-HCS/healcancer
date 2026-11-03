'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { BlogStatusBadge } from '@/components/BlogStatusBadge';
import { Plus, Edit, Trash2, Send, Eye, MessageCircle, Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Blog {
    id: string;
    title: string;
    status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';
    rejectionReason?: string;
    updatedAt: string;
}

export default function BlogsPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        try {
            const res = await fetch('/api/blogs');
            if (res.ok) {
                const data = await res.json();
                setBlogs(data);
            }
        } catch (error) {
            console.error('Failed to fetch blogs', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this blog?')) return;
        
        try {
            const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setBlogs(blogs.filter(b => b.id !== id));
            }
        } catch (error) {
            console.error('Failed to delete', error);
        }
    };

    const handleSubmitForApproval = async (id: string) => {
        if (!confirm('Submit for approval? You wont be able to edit it while pending.')) return;

        try {
            const res = await fetch(`/api/blogs/${id}/submit`, { method: 'PUT' });
            if (res.ok) {
                fetchBlogs(); // Refresh list
            }
        } catch (error) {
             console.error('Failed to submit', error);
        }
    };

    const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        setNotification(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/blogs/import', {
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
                    message: data.message || `Successfully imported ${data.count} blogs!`,
                });
                await fetchBlogs();
            } else {
                setNotification({
                    type: 'error',
                    message: data.error || 'Failed to import blogs CSV.',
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

    if (loading) {
        return <div className="p-8">Loading...</div>;
    }

    return (
        <div className="container mx-auto py-6 md:py-10 space-y-8 px-4 md:px-0">
             {/* Header */}
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                     <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">My Blogs</h2>
                     <p className="text-slate-600 mt-1">Manage your blog posts.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    {/* Export CSV Button */}
                    <a href="/api/blogs/export" download="blogs.csv">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 h-10 px-4 transition-colors shadow-sm"
                        >
                            <Download className="mr-2 h-4 w-4" />
                            Export CSV
                        </button>
                    </a>

                    {/* Import CSV Button */}
                    <label className="cursor-pointer inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 h-10 px-4 transition-colors shadow-sm">
                        <Upload className="mr-2 h-4 w-4" />
                        {importing ? 'Importing...' : 'Import CSV'}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv"
                            className="hidden"
                            disabled={importing}
                            onChange={handleImportCsv}
                        />
                    </label>

                    {/* Create New Button */}
                    <Link href="/dashboard/blogs/create">
                        <button className="inline-flex items-center justify-center rounded-full text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 h-10 px-6 transition-colors shadow-sm">
                            <Plus className="mr-2 h-4 w-4" />
                            Create New
                        </button>
                    </Link>
                </div>
             </div>

             {/* Notification banner */}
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

             <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {blogs.map(blog => (
                    <div key={blog.id} className="rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow flex flex-col p-6">
                        {/* Header: Title and Status */}
                        <div className="flex flex-col space-y-4 mb-6">
                            <h3 className="text-2xl font-bold leading-tight tracking-tight text-slate-900">{blog.title}</h3>
                            <div className="flex">
                                <BlogStatusBadge status={blog.status} />
                            </div>
                        </div>

                        {/* Spacer to push footer down */}
                        <div className="flex-grow" />

                        {/* Metadata Row */}
                        <div className="flex items-center justify-between text-slate-500 text-sm mb-6">
                            <span>Last updated: {new Date(blog.updatedAt).toLocaleDateString()}</span>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1">
                                    <Eye className="w-4 h-4" />
                                    <span>0</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <MessageCircle className="w-4 h-4" />
                                    <span>0</span>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="flex flex-col gap-2">
                            {(blog.status === 'PENDING_APPROVAL' || blog.status === 'APPROVED' || blog.status === 'PUBLISHED') && (
                                <Link href={`/dashboard/blogs/${blog.id}/preview`} className="w-full">
                                    <button className="w-full inline-flex items-center justify-center rounded-full text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 h-10 px-4 transition-colors">
                                        View / Preview
                                    </button>
                                </Link>
                            )}

                             {(blog.status === 'DRAFT' || blog.status === 'REJECTED') && (
                                <div className="flex gap-2">
                                     <Link href={`/dashboard/blogs/${blog.id}/edit`} className="flex-1">
                                        <button className="w-full inline-flex items-center justify-center rounded-full text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 h-10 px-4 transition-colors">
                                            Edit
                                        </button>
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(blog.id)}
                                        className="inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-200 hover:bg-red-50 hover:text-red-600 h-10 w-10 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                            
                             {(blog.status === 'DRAFT' || blog.status === 'REJECTED') && (
                                 <button 
                                     onClick={() => handleSubmitForApproval(blog.id)}
                                     className="w-full inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-900 text-slate-900 hover:bg-slate-50 h-10 px-4 transition-colors"
                                 >
                                     <Send className="w-4 h-4 mr-2" />
                                     Submit for Approval
                                 </button>
                             )}
                             
                             {blog.rejectionReason && (
                                 <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded-md">
                                     Rejection Reason: {blog.rejectionReason}
                                 </div>
                             )}
                        </div>
                    </div>
                ))}
                
                {blogs.length === 0 && (
                     <div className="col-span-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-xl border-slate-200 bg-slate-50">
                        <p className="text-lg font-medium text-slate-900">No blogs found in database</p>
                        <p className="text-slate-600 mt-1 max-w-md">The blog database is currently clean and empty. You can create a new post or import blogs from a CSV file exported from the Node.js project.</p>
                        <div className="flex items-center gap-3 mt-6">
                            <label className="cursor-pointer inline-flex items-center justify-center rounded-full text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 h-10 px-5 transition-colors shadow-sm">
                                <Upload className="mr-2 h-4 w-4" />
                                {importing ? 'Importing...' : 'Import CSV'}
                                <input
                                    type="file"
                                    accept=".csv"
                                    className="hidden"
                                    disabled={importing}
                                    onChange={handleImportCsv}
                                />
                            </label>
                            <Link href="/dashboard/blogs/create">
                                <button className="inline-flex items-center justify-center rounded-full text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 h-10 px-6 transition-colors shadow-sm">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create New
                                </button>
                            </Link>
                        </div>
                     </div>
                )}
             </div>
        </div>
    );
}
