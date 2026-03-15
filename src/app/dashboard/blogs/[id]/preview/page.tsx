'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { BlogStatusBadge } from '@/components/BlogStatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, CheckCircle, XCircle, ArrowLeft, Loader2, Edit } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/RichTextEditor'; // Used for ready-only view

export default function PreviewBlogPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [blog, setBlog] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectInput, setShowRejectInput] = useState(false);

    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        fetchBlog();
        fetchUserRole();
    }, [id]);

    const fetchUserRole = async () => {
        try {
            const res = await fetch('/api/user/me');
            if (res.ok) {
                const data = await res.json();
                setUserRole(data.role);
            }
        } catch (error) {
            console.error('Failed to fetch user role', error);
        }
    };

    const fetchBlog = async () => {
        try {
            const res = await fetch(`/api/blogs/${id}`);
            if (!res.ok) throw new Error('Failed to fetch blog');
            const data = await res.json();
            setBlog(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        if (!confirm('Are you sure you want to approve and publish this blog?')) return;
        setProcessing(true);
        try {
            const res = await fetch(`/api/blogs/${id}/approve`, { method: 'PUT' });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text);
            }
            router.push('/dashboard/blogs/approvals');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
            setProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }
        setProcessing(true);
        try {
            const res = await fetch(`/api/blogs/${id}/reject`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: rejectionReason }),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text);
            }
            router.push('/dashboard/blogs/approvals');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
            setProcessing(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!blog) return <div>Blog not found</div>;

    return (
        <div className="container mx-auto py-10 space-y-8 max-w-6xl">
            {/* Header */}
            <div>
                 <h2 className="text-3xl font-extrabold tracking-tight text-[#171717]">Preview Blog</h2>
            </div>
            
            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        {/* Featured Image */}
                         {blog.featuredImage ? (
                            <div className="w-full h-[300px] overflow-hidden bg-gray-50">
                                <img 
                                    src={blog.featuredImage || '/images/default-img.png'} 
                                    alt={blog.title} 
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ) : (
                             <div className="w-full h-[150px] bg-gray-50 flex items-center justify-center text-gray-400">
                                 No Cover Image
                             </div>
                        )}
                        
                        <div className="p-8">
                             {/* Title & Status */}
                             <div className="flex items-start justify-between gap-4 mb-6">
                                 <h1 className="text-4xl font-extrabold text-[#171717] leading-tight">{blog.title}</h1>
                                 <div className="shrink-0">
                                     <BlogStatusBadge status={blog.status} />
                                 </div>
                             </div>

                             {/* Metadata */}
                             <div className="flex items-center gap-3 mb-8 pb-8 border-b border-gray-100">
                                 {blog.author.imageUrl ? (
                                    <img src={blog.author.imageUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                                 ) : (
                                    <div className="h-10 w-10 rounded-full bg-gray-200" />
                                 )}
                                 <div className="text-sm">
                                     <p className="font-medium text-[#171717]">
                                         By {blog.author.firstName} {blog.author.lastName}
                                     </p>
                                     <p className="text-[#625f5f]">
                                         {new Date(blog.createdAt).toLocaleDateString()}
                                     </p>
                                 </div>
                             </div>

                             {/* Blog Content */}
                             <div className="prose max-w-none prose-headings:text-[#171717] prose-p:text-[#625f5f] prose-li:text-[#625f5f] prose-strong:text-[#171717]">
                                <RichTextEditor content={blog.content} onChange={() => {}} editable={false} />
                             </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Actions */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sticky top-6">
                        <h3 className="text-lg font-bold text-[#171717] mb-4">Actions</h3>
                        
                        <div className="space-y-3">
                            {blog.status === 'PENDING_APPROVAL' ? (
                                <>
                                    {userRole === 'SUPERADMIN' ? (
                                        <>
                                            <Button 
                                                onClick={handleApprove} 
                                                className="w-full bg-[#22c55e] hover:bg-[#16a34a] text-white font-medium h-10 rounded-md shadow-sm transition-all"
                                                disabled={processing}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                Approve & Publish
                                            </Button>
                                            
                                            {!showRejectInput ? (
                                                <Button 
                                                    onClick={() => setShowRejectInput(true)} 
                                                    className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-medium h-10 rounded-md shadow-sm transition-all"
                                                    disabled={processing}
                                                >
                                                    <XCircle className="mr-2 h-4 w-4" />
                                                    Reject
                                                </Button>
                                            ) : (
                                                <div className="space-y-3 pt-2">
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-medium text-[#171717]">Rejection Reason</Label>
                                                        <textarea 
                                                            className="w-full min-h-[100px] p-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500/20"
                                                            value={rejectionReason}
                                                            onChange={(e) => setRejectionReason(e.target.value)}
                                                            placeholder="Please explain why this blog is being rejected..."
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <Button 
                                                            variant="outline"
                                                            onClick={() => setShowRejectInput(false)}
                                                            className="w-full"
                                                        >
                                                            Cancel
                                                        </Button>
                                                        <Button 
                                                            onClick={handleReject}
                                                            className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white"
                                                            disabled={processing}
                                                        >
                                                            Confirm
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        // Non-superadmin view (Admin)
                                        <Button 
                                            onClick={() => router.push(`/dashboard/blogs/${id}/edit`)} 
                                            className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium h-10 rounded-md shadow-sm transition-all"
                                            disabled={processing}
                                        >
                                            <Edit className="mr-2 h-4 w-4" />
                                            Edit Blog
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 text-center">
                                    <p className="text-sm text-[#625f5f]">
                                        Current Status: <span className="font-medium text-[#171717]">{blog.status}</span>
                                    </p>
                                    {blog.status === 'PUBLISHED' && (
                                        <p className="text-xs text-[#22c55e] mt-1 font-medium">Live on site</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
