'use client';

import { useEffect, useState } from 'react';
import { BlogStatusBadge } from '@/components/BlogStatusBadge';
import { CheckCircle, XCircle, Eye, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface Blog {
    id: string;
    title: string;
    featuredImage: string | null;
    status: 'PENDING_APPROVAL' | 'APPROVED' | 'PUBLISHED' | 'REJECTED' | 'DRAFT';
    isFeatured: boolean;
    author: {
        firstName: string | null;
        lastName: string | null;
        email: string;
        imageUrl: string | null;
    };
    createdAt: string;
}

export default function BlogApprovalsPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'drafts'>('pending');

    useEffect(() => {
        fetchBlogs();
    }, [activeTab]);

    const fetchBlogs = async () => {
        setLoading(true);
        try {
            let url = '/api/blogs/pending';
            if (activeTab === 'approved') {
                url = '/api/blogs/admin?status=APPROVED,PUBLISHED';
            } else if (activeTab === 'drafts') {
                url = '/api/blogs/admin?status=DRAFT,REJECTED';
            }
            
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setBlogs(data);
            } else {
                setBlogs([]);
            }
        } catch (error) {
            console.error('Failed to fetch blogs', error);
            setBlogs([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this blog? This action cannot be undone.')) return;
        
        try {
            const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setBlogs(blogs.filter(b => b.id !== id));
            } else {
                alert('Failed to delete blog');
            }
        } catch (error) {
            console.error('Failed to delete', error);
            alert('Failed to delete blog');
        }
    };

    const toggleFeatured = async (id: string, currentStatus: boolean) => {
        try {
            // Optimistic update
            setBlogs(blogs.map(b => b.id === id ? { ...b, isFeatured: !currentStatus } : b));

            const res = await fetch(`/api/blogs/${id}/feature`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isFeatured: !currentStatus })
            });

            if (!res.ok) {
                // Revert on failure
                setBlogs(blogs.map(b => b.id === id ? { ...b, isFeatured: currentStatus } : b));
                alert('Failed to update featured status');
            }
        } catch (error) {
            setBlogs(blogs.map(b => b.id === id ? { ...b, isFeatured: currentStatus } : b));
            console.error('Failed to toggle featured', error);
        }
    };

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-[#171717]">Manage Blogs</h2>
                    <p className="text-[#625f5f] mt-1">Review pending approvals and manage approved blogs.</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                <button
                    onClick={() => setActiveTab('pending')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === 'pending'
                            ? 'bg-black text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                    Pending Approval
                </button>
                <button
                    onClick={() => setActiveTab('approved')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === 'approved'
                            ? 'bg-black text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                    Approved
                </button>
                <button
                    onClick={() => setActiveTab('drafts')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === 'drafts'
                            ? 'bg-black text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                    Drafts
                </button>
            </div>

            {loading ? (
                <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : (
                <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                    <div className="relative w-full overflow-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-[#171717] font-semibold">
                                <tr className="border-b border-gray-100">
                                    <th className="h-12 px-6 py-4 align-middle w-[100px]">Cover</th>
                                    <th className="h-12 px-6 py-4 align-middle">Title</th>
                                    <th className="h-12 px-6 py-4 align-middle">Author</th>
                                    <th className="h-12 px-6 py-4 align-middle">Submitted</th>
                                    <th className="h-12 px-6 py-4 align-middle">Status</th>
                                    {activeTab === 'approved' && <th className="h-12 px-6 py-4 align-middle text-center">Featured</th>}
                                    <th className="h-12 px-6 py-4 align-middle text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {blogs.map((blog) => (
                                    <tr key={blog.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-6 align-middle">
                                            {blog.featuredImage ? (
                                                <div className="h-12 w-16 overflow-hidden rounded-md border border-gray-100">
                                                    <img 
                                                        src={blog.featuredImage} 
                                                        alt={blog.title} 
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="h-12 w-16 rounded-md border border-gray-200 bg-gray-50 flex flex-col items-center justify-center text-gray-400 gap-1">
                                                    <div className="block rounded-full border border-gray-400 p-[2px]">
                                                        <div className="w-2 h-2 border-t border-r border-gray-400 transform rotate-45" /> 
                                                        {/* Simple visual placeholder, or use an icon */}
                                                    </div>
                                                    <span className="text-[10px] leading-none">No Cover</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-6 align-middle font-medium text-[#171717]">{blog.title}</td>
                                        <td className="p-6 align-middle">
                                            <div className="flex items-center gap-3">
                                                {blog.author.imageUrl ? (
                                                    <img src={blog.author.imageUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                                                ) : (
                                                    <div className="h-8 w-8 rounded-full bg-gray-200" />
                                                )}
                                                <span className="text-[#171717]">
                                                    {blog.author.firstName} {blog.author.lastName}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-6 align-middle text-[#625f5f]">{new Date(blog.createdAt).toLocaleDateString()}</td>
                                        <td className="p-6 align-middle">
                                            <BlogStatusBadge status={blog.status} />
                                        </td>
                                        {activeTab === 'approved' && (
                                            <td className="p-6 align-middle text-center">
                                                <button
                                                    onClick={() => toggleFeatured(blog.id, blog.isFeatured)}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                                                        blog.isFeatured ? 'bg-black' : 'bg-gray-200'
                                                    }`}
                                                >
                                                    <span
                                                        className={`${
                                                            blog.isFeatured ? 'translate-x-6' : 'translate-x-1'
                                                        } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                                                    />
                                                </button>
                                            </td>
                                        )}
                                        <td className="p-6 align-middle text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/dashboard/blogs/${blog.id}/preview`}>
                                                    <button className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-black text-white hover:bg-gray-800 h-9 px-4 transition-colors">
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        {activeTab === 'pending' ? 'Review' : 'View'}
                                                    </button>
                                                </Link>
                                                {(activeTab === 'approved' || activeTab === 'drafts') && (
                                                    <>
                                                        <Link href={`/dashboard/blogs/${blog.id}/edit`}>
                                                             <button className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-gray-200 hover:bg-gray-50 text-gray-700 h-9 px-3 transition-colors">
                                                                <Edit className="h-4 w-4 mr-2" />
                                                                Edit
                                                            </button>
                                                        </Link>
                                                        <button 
                                                            onClick={() => handleDelete(blog.id)}
                                                            className="inline-flex items-center justify-center rounded-md text-sm font-medium text-red-600 hover:bg-red-50 h-9 w-9 transition-colors"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {blogs.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-muted-foreground">
                                            {activeTab === 'pending' 
                                                ? 'No pending approvals found.' 
                                                : activeTab === 'approved' 
                                                ? 'No approved blogs found.' 
                                                : 'No drafts found.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
