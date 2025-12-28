'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { RichTextEditor } from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { CoverImageUpload } from '@/components/CoverImageUpload';

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const res = await fetch(`/api/blogs/${id}`);
                if (!res.ok) throw new Error('Failed to fetch blog');
                const data = await res.json();
                setTitle(data.title);
                setContent(data.content);
                setCoverImage(data.featuredImage || '');
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchBlog();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const res = await fetch(`/api/blogs/${id}`, {
                method: 'PUT',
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
                throw new Error(text || 'Failed to update blog');
            }

            router.push('/dashboard/blogs');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="container mx-auto py-10 space-y-8 max-w-5xl">
            <div className="space-y-1">
                <h2 className="text-3xl font-extrabold tracking-tight text-[#171717]">Edit Blog</h2>
                <div className="flex items-center text-sm text-muted-foreground">
                    <span className="hover:text-foreground cursor-pointer" onClick={() => router.push('/dashboard')}>Home</span>
                    <span className="mx-2">&gt;</span>
                    <span className="text-foreground font-medium">Edit Blog</span>
                </div>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card className="border-gray-200 shadow-sm rounded-xl overflow-hidden bg-white">
                <CardContent className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-2">
                             <Label className="text-base font-semibold text-[#171717]">Featured Image</Label>
                             <CoverImageUpload value={coverImage} onChange={setCoverImage} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="title" className="text-base font-semibold text-[#171717]">Title</Label>
                            <Input
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                className="h-12 text-lg border-gray-200 focus-visible:ring-blue-600"
                                placeholder="Enter blog title"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-base font-semibold text-[#171717]">Content</Label>
                            <div className="min-h-[400px] border rounded-md border-gray-200">
                                <RichTextEditor
                                    content={content}
                                    onChange={setContent}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <Button 
                                type="button" 
                                variant="outline" 
                                onClick={() => router.back()}
                                className="h-10 px-6 border-gray-200 text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </Button>
                            <Button 
                                type="submit" 
                                disabled={saving}
                                className="h-10 px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium"
                            >
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
