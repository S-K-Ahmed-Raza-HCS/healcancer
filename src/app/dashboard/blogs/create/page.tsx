'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RichTextEditor } from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, ArrowLeft, Loader2, Globe, Plus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CoverImageUpload } from '@/components/CoverImageUpload';

export default function CreateBlogPage() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [featuredImageAlt, setFeaturedImageAlt] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [authors, setAuthors] = useState<any[]>([]);
    const [selectedAuthorId, setSelectedAuthorId] = useState('');
    const [seoTitle, setSeoTitle] = useState('');
    const [seoDescription, setSeoDescription] = useState('');
    const [seoKeywords, setSeoKeywords] = useState('');
    const [directSummary, setDirectSummary] = useState('');
    const [structuredData, setStructuredData] = useState('');
    const [reviewers, setReviewers] = useState<any[]>([]);
    const [selectedReviewerId, setSelectedReviewerId] = useState('');
    const [reviewerProfiles, setReviewerProfiles] = useState<any[]>([]);
    const [selectedReviewerProfileId, setSelectedReviewerProfileId] = useState('');

    useEffect(() => {
        const fetchAuthors = async () => {
            try {
                const res = await fetch('/api/authors');
                if (res.ok) {
                    const data = await res.json();
                    setAuthors(data);
                }
            } catch (err) {
                console.error('Failed to fetch authors', err);
            }
        };
        const fetchReviewers = async () => {
            try {
                const res = await fetch('/api/reviewers');
                if (res.ok) {
                    const data = await res.json();
                    setReviewers(data);
                }
            } catch (err) {
                console.error('Failed to fetch reviewers', err);
            }
        };
        const fetchReviewerProfiles = async () => {
            try {
                const res = await fetch('/api/reviewers/profile');
                if (res.ok) {
                    const data = await res.json();
                    setReviewerProfiles(data);
                }
            } catch (err) {
                console.error('Failed to fetch reviewer profiles', err);
            }
        };
        fetchAuthors();
        fetchReviewers();
        fetchReviewerProfiles();
    }, []);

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
                    slug: slug || undefined,
                    content,
                    featuredImage: coverImage,
                    featuredImageAlt,
                    blogAuthorId: selectedAuthorId || null,
                    reviewerId: selectedReviewerProfileId || null,
                    seoTitle: seoTitle || null,
                    seoDescription: seoDescription || null,
                    seoKeywords: seoKeywords || null,
                    directSummary: directSummary || null,
                    structuredData: structuredData || null,
                    approvedBy: selectedReviewerId || null,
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
                         <div className="space-y-2 mt-4">
                             <Label htmlFor="featuredImageAlt" className="text-sm font-semibold text-gray-700">Cover Image Alt Text (SEO)</Label>
                             <Input
                                 id="featuredImageAlt"
                                 value={featuredImageAlt}
                                 onChange={(e) => setFeaturedImageAlt(e.target.value)}
                                 className="h-10 border-gray-200 focus-visible:ring-blue-600"
                                 placeholder="Describe the cover image for screen readers and SEO"
                             />
                         </div>
                    </div>

                    {/* Title & Slug */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        <div className="space-y-2">
                            <Label htmlFor="slug" className="text-sm font-semibold text-gray-700">Custom URL Slug (Optional)</Label>
                            <Input
                                id="slug"
                                placeholder="e.g. my-awesome-blog-post"
                                value={slug}
                                onChange={(e) => setSlug(e.target.value)}
                                className="h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500">Leave blank to auto-generate from the title.</p>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Content</Label>
                        <RichTextEditor
                            content={content}
                            onChange={setContent}
                        />
                    </div>

                    {/* Author Selection */}
                    <div className="space-y-3 border-t border-gray-100 pt-6">
                        <div className="flex justify-between items-center">
                            <Label className="text-sm font-semibold text-gray-700">Display Author</Label>
                            <Button 
                                type="button" 
                                variant="ghost" 
                                size="sm"
                                onClick={() => router.push('/dashboard/blogs/contributors?tab=authors')}
                                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 p-0 h-auto hover:bg-transparent"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Create New Author
                            </Button>
                        </div>
                        <p className="text-xs text-gray-500">Choose whose name should display as the author of this blog post.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            <div 
                                onClick={() => setSelectedAuthorId('')}
                                className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center gap-3 bg-white ${!selectedAuthorId ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600' : 'border-gray-200 hover:bg-gray-50'}`}
                            >
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 font-bold shrink-0 text-sm border border-gray-200">
                                    U
                                </div>
                                <div className="min-w-0">
                                    <p className="font-semibold text-sm text-gray-900 truncate">Default (Me)</p>
                                    <p className="text-xs text-gray-500 truncate">Creator Account</p>
                                </div>
                            </div>
                            {authors.map((author) => (
                                <div 
                                    key={author.id}
                                    onClick={() => setSelectedAuthorId(author.id)}
                                    className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center gap-3 bg-white ${selectedAuthorId === author.id ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600' : 'border-gray-200 hover:bg-gray-50'}`}
                                >
                                    <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-100 bg-slate-50 shrink-0">
                                        {author.image ? (
                                            <img src={author.image} alt={author.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-600 font-bold text-sm">
                                                {author.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-sm text-gray-900 truncate">{author.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{author.occupation || author.position || 'Author'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Display Reviewer Profile Selection */}
                    <div className="space-y-3 border-t border-gray-100 pt-6">
                        <div className="flex justify-between items-center">
                            <Label className="text-sm font-semibold text-gray-700">Display Reviewer Profile</Label>
                            <Button 
                                type="button" 
                                variant="ghost" 
                                size="sm"
                                onClick={() => router.push('/dashboard/blogs/contributors?tab=reviewers')}
                                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 p-0 h-auto hover:bg-transparent"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Create New Reviewer
                            </Button>
                        </div>
                        <p className="text-xs text-gray-500">Choose which medical professional profile should display as the reviewer of this blog post.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            <div 
                                onClick={() => setSelectedReviewerProfileId('')}
                                className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center gap-3 bg-white ${!selectedReviewerProfileId ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600' : 'border-gray-200 hover:bg-gray-50'}`}
                            >
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 font-bold shrink-0 text-sm border border-gray-200">
                                    N
                                </div>
                                <div className="min-w-0">
                                    <p className="font-semibold text-sm text-gray-900 truncate">None</p>
                                    <p className="text-xs text-gray-500 truncate">Skip reviewer profile display</p>
                                </div>
                            </div>
                            {reviewerProfiles.map((profile) => (
                                <div 
                                    key={profile.id}
                                    onClick={() => setSelectedReviewerProfileId(profile.id)}
                                    className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center gap-3 bg-white ${selectedReviewerProfileId === profile.id ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600' : 'border-gray-200 hover:bg-gray-50'}`}
                                >
                                    <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-100 bg-slate-50 shrink-0">
                                        {profile.image ? (
                                            <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-600 font-bold text-sm">
                                                {profile.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-sm text-gray-900 truncate">{profile.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{profile.occupation || 'Reviewer'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* SEO Metadata Settings */}
                    <div className="border-t border-gray-100 pt-6 space-y-4">
                        <div className="flex items-center gap-2">
                            <Globe className="w-5 h-5 text-blue-600" />
                            <div>
                                <h3 className="text-sm font-bold text-gray-900">SEO Search Engine Settings</h3>
                                <p className="text-xs text-gray-500">Provide custom titles and descriptions to optimize how this blog appears on Google search results.</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label htmlFor="seoTitle" className="text-xs font-semibold text-gray-700">SEO Title</Label>
                                    <span className={`text-[10px] ${seoTitle.length > 60 || seoTitle.length < 30 ? 'text-amber-600 font-medium' : 'text-green-600 font-medium'}`}>
                                        {seoTitle.length} / 60 chars (Recommended: 30-60)
                                    </span>
                                </div>
                                <Input
                                    id="seoTitle"
                                    placeholder="Enter search engine title (defaults to Blog Title)..."
                                    value={seoTitle}
                                    onChange={(e) => setSeoTitle(e.target.value)}
                                    className="h-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm text-gray-900 placeholder:text-gray-400"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label htmlFor="seoDescription" className="text-xs font-semibold text-gray-700">SEO Meta Description</Label>
                                    <span className={`text-[10px] ${seoDescription.length > 160 || seoDescription.length < 120 ? 'text-amber-600 font-medium' : 'text-green-600 font-medium'}`}>
                                        {seoDescription.length} / 160 chars (Recommended: 120-160)
                                    </span>
                                </div>
                                <textarea
                                    id="seoDescription"
                                    rows={3}
                                    placeholder="Enter a compelling snippet for search results..."
                                    value={seoDescription}
                                    onChange={(e) => setSeoDescription(e.target.value)}
                                    className="w-full p-3 border border-gray-200 rounded-md text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="seoKeywords" className="text-xs font-semibold text-gray-700">SEO Keywords</Label>
                                <Input
                                    id="seoKeywords"
                                    placeholder="e.g. oncology, cancer treatment, chemotherapy care"
                                    value={seoKeywords}
                                    onChange={(e) => setSeoKeywords(e.target.value)}
                                    className="h-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm text-gray-900 placeholder:text-gray-400"
                                />
                                <p className="text-[10px] text-gray-400">Comma-separated keywords representing this article.</p>
                            </div>

                            <div className="space-y-1.5 pt-4 border-t border-gray-100 mt-4">
                                <Label htmlFor="structuredData" className="text-xs font-semibold text-gray-700">Structured Data (JSON-LD)</Label>
                                <textarea
                                    id="structuredData"
                                    rows={5}
                                    placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "BlogPosting"\n}`}
                                    value={structuredData}
                                    onChange={(e) => setStructuredData(e.target.value)}
                                    className="w-full p-3 border border-gray-200 rounded-md text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                                />
                                <p className="text-[10px] text-gray-400">Add custom Schema.org JSON-LD to enhance rich snippets in search results.</p>
                            </div>
                        </div>
                    </div>

                    {/* AI Direct Answer Snippet Box */}
                    <div className="border-t border-gray-100 pt-6 space-y-4">
                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                                <Label htmlFor="directSummary" className="text-xs font-semibold text-gray-700">AI Search Snippet / Direct Summary</Label>
                                <span className={`text-[10px] ${directSummary.length > 300 ? 'text-amber-600 font-medium' : 'text-gray-500'}`}>
                                    {directSummary.length} / 300 chars
                                </span>
                            </div>
                            <textarea
                                id="directSummary"
                                rows={3}
                                maxLength={300}
                                placeholder="Write a concise 50-70 word answer directly answering the main question of the article. This will be shown at the top of the post and indexed by AI search engines."
                                value={directSummary}
                                onChange={(e) => setDirectSummary(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-md text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                        </div>
                    </div>



                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4">
                        <Button 
                            type="button"
                            variant="outline" 
                            className="border-gray-300 text-slate-700 hover:bg-gray-50 h-10 px-6"
                            onClick={(e) => handleSubmit(e, 'DRAFT')}
                            disabled={loading}
                        >
                            Save as Draft
                        </Button>
                        <Button 
                            type="button"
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
