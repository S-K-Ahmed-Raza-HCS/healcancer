'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RichTextEditor } from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CoverImageUpload } from '@/components/CoverImageUpload';

export default function CreateBlogPage() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent | React.MouseEvent, action: 'DRAFT' | 'PUBLISHED' = 'DRAFT') => {
        // e.preventDefault(); // If it's a form submit event
        if (e && 'preventDefault' in e) e.preventDefault();

        setLoading(true);
        setError('');

        if (!title.trim()) {
            setError('Title is required');
            setLoading(false);
            return;
        }

        try {
             // If action is PUBLISHED, we might want to change status logic or API.
             // Our API creates as DRAFT by default. 
             // If user clicks "Publish Post", we should create then submit/approve? 
             // Or maybe just create as draft then immediately call submit?
             // Since this is "Create Blog", let's assume "Save as Draft" creates draft.
             // "Publish Post" might be creating draft then submitting?
             // Requirement: "Allow admins to create blogs... send them for approval... publish only after approval"
             // So "Publish Post" for an Admin probably means "Submit for Approval".
             // If I am superadmin, maybe I can publish directly?
             // For now let's treat "Publish Post" as "Create & Submit".

             const res = await fetch('/api/blogs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title,
                    content,
                    featuredImage: coverImage,
                }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to create blog');
            }

            const blog = await res.json();
            
            if (action === 'PUBLISHED') {
                // Determine if we should submit for approval
                // Admin -> Submit
                // Superadmin -> Publish?
                // The API route currently handles "Submit" (PUT /submit).
                await fetch(`/api/blogs/${blog.id}/submit`, { method: 'PUT' });
            }

            router.push('/dashboard/blogs');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto max-w-5xl py-10 space-y-8">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
                <Button variant="ghost" className="gap-2 pl-0 hover:bg-transparent hover:text-gray-600" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>
                <Button variant="outline" onClick={() => { /* Toggle preview mode? Or standard preview */ }}>
                    Preview
                </Button>
            </div>

            {/* Page Title */}
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">Create Blog</h1>
                <p className="text-gray-500">Draft a new blog post.</p>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card className="border-gray-200 shadow-sm">
                <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-semibold text-gray-700">Blog Details</CardTitle>
                    <CardDescription className="text-gray-500">
                        Fill in the title and content for your blog. It will be saved as a draft initially.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    {/* Cover Image */}
                    <div className="space-y-3">
                         <CoverImageUpload value={coverImage} onChange={setCoverImage} />
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-sm font-semibold text-gray-700">Title</Label>
                        <Input
                            id="title"
                            placeholder="Enter an eye-catching headline..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Content */}
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Content</Label>
                        <RichTextEditor
                            content={content}
                            onChange={setContent}
                        />
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4">
                        <Button 
                            variant="outline" 
                            className="border-gray-300 text-gray-200 hover:bg-gray-50 h-10 px-6"
                            onClick={(e) => handleSubmit(e, 'DRAFT')}
                            disabled={loading}
                        >
                            Save as Draft
                        </Button>
                        <Button 
                            className="bg-[#4F46E5] hover:bg-[#4338CA] text-white h-10 px-6" // Indigo/Purple color often used for 'Publish'
                            onClick={(e) => handleSubmit(e, 'PUBLISHED')}
                            disabled={loading}
                        >
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Publish Post
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
