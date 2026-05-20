'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CoverImageUpload } from '@/components/CoverImageUpload';
import { Loader2, Plus, Edit, Trash2, User, Briefcase, BadgeInfo, FileText, ArrowLeft, X } from 'lucide-react';

interface Author {
    id: string;
    name: string;
    image: string | null;
    description: string | null;
    occupation: string | null;
    position: string | null;
    updatedAt: string;
}

export default function AuthorsPage() {
    const router = useRouter();
    const [authors, setAuthors] = useState<Author[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAuthorId, setEditingAuthorId] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [image, setImage] = useState('');
    const [description, setDescription] = useState('');
    const [occupation, setOccupation] = useState('');
    const [position, setPosition] = useState('');

    useEffect(() => {
        fetchAuthors();
    }, []);

    const fetchAuthors = async () => {
        try {
            const res = await fetch('/api/authors');
            if (!res.ok) throw new Error('Failed to fetch authors');
            const data = await res.json();
            setAuthors(data);
        } catch (err: any) {
            setError(err.message || 'Error fetching authors');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName('');
        setImage('');
        setDescription('');
        setOccupation('');
        setPosition('');
        setEditingAuthorId(null);
        setIsFormOpen(false);
        setError('');
    };

    const handleEditClick = (author: Author) => {
        setName(author.name);
        setImage(author.image || '');
        setDescription(author.description || '');
        setOccupation(author.occupation || '');
        setPosition(author.position || '');
        setEditingAuthorId(author.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        if (!name.trim()) {
            setError('Author name is required');
            setSubmitting(false);
            return;
        }

        const url = editingAuthorId ? `/api/authors/${editingAuthorId}` : '/api/authors';
        const method = editingAuthorId ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    image: image || null,
                    description: description || null,
                    occupation: occupation || null,
                    position: position || null,
                }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to save author');
            }

            setSuccess(editingAuthorId ? 'Author updated successfully!' : 'Author created successfully!');
            resetForm();
            fetchAuthors();
            
            // Auto hide success message
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this author profile?')) return;
        
        setError('');
        setSuccess('');
        try {
            const res = await fetch(`/api/authors/${id}`, { method: 'DELETE' });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to delete author');
            }
            
            setSuccess('Author deleted successfully!');
            fetchAuthors();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Could not delete author');
        }
    };

    return (
        <div className="container mx-auto py-6 md:py-10 space-y-8 px-4 md:px-0 max-w-5xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Manage Authors</h2>
                    <p className="text-slate-600 mt-1">Add, update, and manage display authors for your blog articles.</p>
                </div>
                {!isFormOpen && (
                    <Button 
                        onClick={() => setIsFormOpen(true)}
                        className="self-start md:self-auto bg-blue-600 hover:bg-blue-700 text-white font-medium h-10 px-6 rounded-full shadow-sm transition-colors"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Author
                    </Button>
                )}
            </div>

            {error && (
                <Alert variant="destructive" className="rounded-xl border-red-200 bg-red-50 text-red-900">
                    <AlertTitle className="font-bold">Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {success && (
                <Alert className="rounded-xl border-green-200 bg-green-50 text-green-900">
                    <AlertTitle className="font-bold text-green-800">Success</AlertTitle>
                    <AlertDescription>{success}</AlertDescription>
                </Alert>
            )}

            {/* Create/Edit Form Container */}
            {isFormOpen && (
                <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white">
                    <CardHeader className="border-b border-slate-100 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-xl font-bold text-slate-900">
                                {editingAuthorId ? 'Edit Author Profile' : 'Create Author Profile'}
                            </CardTitle>
                            <CardDescription>
                                {editingAuthorId ? 'Update the details for this author profile.' : 'Add a new author profile to assign to your blog posts.'}
                            </CardDescription>
                        </div>
                        <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Left: Avatar Image Upload */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-slate-900">Author Image / Avatar</Label>
                                    <div className="h-64 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                                        <CoverImageUpload value={image} onChange={setImage} />
                                    </div>
                                    <p className="text-xs text-slate-500">Upload a square headshot image for best results.</p>
                                </div>

                                {/* Right: Text details */}
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="author-name" className="text-sm font-semibold text-slate-900">Full Name</Label>
                                        <Input
                                            id="author-name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            placeholder="Dr. Sarah Jenkins"
                                            className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="author-occupation" className="text-sm font-semibold text-slate-900">Occupation / Specialization</Label>
                                        <Input
                                            id="author-occupation"
                                            value={occupation}
                                            onChange={(e) => setOccupation(e.target.value)}
                                            placeholder="Oncologist, Clinical Researcher"
                                            className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="author-position" className="text-sm font-semibold text-slate-900">Position / Title</Label>
                                        <Input
                                            id="author-position"
                                            value={position}
                                            onChange={(e) => setPosition(e.target.value)}
                                            placeholder="Chief of Oncology at City Hospital"
                                            className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="author-desc" className="text-sm font-semibold text-slate-900">Author Description / Biography</Label>
                                <textarea
                                    id="author-desc"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={4}
                                    placeholder="Write a brief professional background or bio for the author. This will be displayed at the bottom of blog articles."
                                    className="w-full p-3 border border-slate-200 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={resetForm}
                                    className="h-10 px-6 border-slate-200 text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    disabled={submitting}
                                    className="h-10 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-colors"
                                >
                                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {editingAuthorId ? 'Save Changes' : 'Create Profile'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Authors Grid List */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : authors.length === 0 ? (
                <div className="text-center p-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                    <User className="mx-auto h-12 w-12 text-slate-400" />
                    <h3 className="mt-4 text-lg font-bold text-slate-900">No author profiles created</h3>
                    <p className="mt-1 text-sm text-slate-600">Create an author profile to link it to your blog posts.</p>
                    <div className="mt-6">
                        <Button 
                            onClick={() => setIsFormOpen(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Create Your First Author
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {authors.map((author) => (
                        <Card key={author.id} className="border-slate-200 shadow-sm rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white flex flex-col justify-between">
                            <CardContent className="p-6 space-y-4">
                                <div className="flex items-start gap-4">
                                    {/* Author Image */}
                                    <div className="relative w-16 h-16 flex-shrink-0 rounded-full overflow-hidden border border-slate-100 bg-slate-50">
                                        {author.image ? (
                                            <img src={author.image} alt={author.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-600 font-bold text-xl">
                                                {author.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Name and occupation details */}
                                    <div className="space-y-1 min-w-0">
                                        <h3 className="text-lg font-bold text-slate-900 truncate">{author.name}</h3>
                                        {author.occupation && (
                                            <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                <span className="truncate">{author.occupation}</span>
                                            </div>
                                        )}
                                        {author.position && (
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <BadgeInfo className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                <span className="truncate">{author.position}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {author.description && (
                                    <p className="text-sm text-slate-600 line-clamp-3 bg-slate-50 p-3 rounded-lg border border-slate-100/50">
                                        {author.description}
                                    </p>
                                )}
                            </CardContent>
                            
                            {/* Card Footer Actions */}
                            <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/50 flex justify-end gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEditClick(author)}
                                    className="border-slate-200 hover:bg-slate-100 text-slate-700 h-9"
                                >
                                    <Edit className="w-4 h-4 mr-1.5" />
                                    Edit
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDelete(author.id)}
                                    className="border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 h-9"
                                >
                                    <Trash2 className="w-4 h-4 mr-1.5" />
                                    Delete
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
