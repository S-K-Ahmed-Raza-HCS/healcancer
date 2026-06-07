'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CoverImageUpload } from '@/components/CoverImageUpload';
import { Loader2, Plus, Edit, Trash2, User, Briefcase, X, Quote, MapPin, Award } from 'lucide-react';
import { MapPickerModal } from '@/components/blog/MapPickerModal';

interface Reviewer {
    id: string;
    name: string;
    image: string | null;
    description: string | null;
    occupation: string | null;
    signatureQuote: string | null;
    career: any; // string[] stored as Json
    officeLocation: string | null;
    updatedAt: string;
}

export function ReviewersManager() {
    const [reviewers, setReviewers] = useState<Reviewer[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingReviewerId, setEditingReviewerId] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [image, setImage] = useState('');
    const [description, setDescription] = useState('');
    const [occupation, setOccupation] = useState('');
    const [signatureQuote, setSignatureQuote] = useState('');
    const [officeLocation, setOfficeLocation] = useState('');
    const [career, setCareer] = useState<string[]>([]);
    const [newCareerItem, setNewCareerItem] = useState('');
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [mapsKey, setMapsKey] = useState('');

    useEffect(() => {
        fetchReviewers();
        fetchMapsKey();
    }, []);

    const fetchMapsKey = async () => {
        try {
            const res = await fetch('/api/maps/key');
            if (res.ok) {
                const data = await res.json();
                setMapsKey(data.key);
            }
        } catch (err) {
            console.error('Failed to fetch Maps key', err);
        }
    };

    const fetchReviewers = async () => {
        try {
            const res = await fetch('/api/reviewers/profile');
            if (!res.ok) throw new Error('Failed to fetch reviewers');
            const data = await res.json();
            setReviewers(data);
        } catch (err: any) {
            setError(err.message || 'Error fetching reviewers');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName('');
        setImage('');
        setDescription('');
        setOccupation('');
        setSignatureQuote('');
        setOfficeLocation('');
        setCareer([]);
        setNewCareerItem('');
        setEditingReviewerId(null);
        setIsFormOpen(false);
        setError('');
    };

    const handleEditClick = (reviewer: Reviewer) => {
        setName(reviewer.name);
        setImage(reviewer.image || '');
        setDescription(reviewer.description || '');
        setOccupation(reviewer.occupation || '');
        setSignatureQuote(reviewer.signatureQuote || '');
        setOfficeLocation(reviewer.officeLocation || '');
        
        let careerList: string[] = [];
        try {
            if (Array.isArray(reviewer.career)) {
                careerList = reviewer.career;
            } else if (reviewer.career && typeof reviewer.career === 'string') {
                careerList = JSON.parse(reviewer.career);
            }
        } catch (e) {
            console.error('Failed to parse career array', e);
        }
        setCareer(careerList);
        
        setEditingReviewerId(reviewer.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const addCareerItem = () => {
        if (newCareerItem.trim()) {
            setCareer([...career, newCareerItem.trim()]);
            setNewCareerItem('');
        }
    };

    const removeCareerItem = (index: number) => {
        setCareer(career.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        if (!name.trim()) {
            setError('Reviewer name is required');
            setSubmitting(false);
            return;
        }

        const url = editingReviewerId ? `/api/reviewers/profile/${editingReviewerId}` : '/api/reviewers/profile';
        const method = editingReviewerId ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    image: image || null,
                    description: description || null,
                    occupation: occupation || null,
                    signatureQuote: signatureQuote || null,
                    career: career,
                    officeLocation: officeLocation || null,
                }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to save reviewer');
            }

            setSuccess(editingReviewerId ? 'Reviewer profile updated!' : 'Reviewer profile created!');
            resetForm();
            fetchReviewers();
            
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this reviewer profile?')) return;
        
        setError('');
        setSuccess('');
        try {
            const res = await fetch(`/api/reviewers/profile/${id}`, { method: 'DELETE' });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to delete reviewer');
            }
            
            setSuccess('Reviewer profile deleted successfully!');
            fetchReviewers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Could not delete reviewer');
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Manage Reviewed By</h2>
                    <p className="text-slate-600 mt-1">Create and manage medical reviewer profiles for credentialing blog content.</p>
                </div>
                {!isFormOpen && (
                    <Button 
                        onClick={() => setIsFormOpen(true)}
                        className="self-start md:self-auto bg-blue-600 hover:bg-blue-700 text-white font-medium h-10 px-6 rounded-full shadow-sm transition-colors"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Reviewer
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

            {/* Create/Edit Form */}
            {isFormOpen && (
                <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white">
                    <CardHeader className="border-b border-slate-100 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-xl font-bold text-slate-900">
                                {editingReviewerId ? 'Edit Reviewer Profile' : 'Create Reviewer Profile'}
                            </CardTitle>
                            <CardDescription>
                                Add credentials, quotes, career achievements, and locations for medical validation.
                            </CardDescription>
                        </div>
                        <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Left: Image Upload */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-slate-900">Reviewer Photo</Label>
                                    <div className="h-64 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                                        <CoverImageUpload value={image} onChange={setImage} />
                                    </div>
                                    <p className="text-xs text-slate-500">Provide a professional square avatar photo.</p>
                                </div>

                                {/* Right: Basic inputs */}
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="rev-name" className="text-sm font-semibold text-slate-900">Full Name (with credentials)</Label>
                                        <Input
                                            id="rev-name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            placeholder="Dr. Sarah Jenkins, MD, PhD"
                                            className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="rev-occupation" className="text-sm font-semibold text-slate-900">Specialization / Department</Label>
                                        <Input
                                            id="rev-occupation"
                                            value={occupation}
                                            onChange={(e) => setOccupation(e.target.value)}
                                            placeholder="Senior Medical Consultant / Oncologist"
                                            className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="rev-location" className="text-sm font-semibold text-slate-900">Office Google Map Location (Link / Coordinates)</Label>
                                        <div className="flex gap-2">
                                            <Input
                                                id="rev-location"
                                                value={officeLocation}
                                                onChange={(e) => setOfficeLocation(e.target.value)}
                                                placeholder="e.g. https://maps.google.com/?q=..."
                                                className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400 flex-1"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setIsMapOpen(true)}
                                                className="bg-slate-100 hover:bg-slate-200 p-2 rounded-md border border-slate-200 flex items-center justify-center cursor-pointer transition-colors"
                                                title="Open Map Picker"
                                            >
                                                <MapPin className="w-5 h-5 text-blue-600" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Quote and Bio */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                                <div className="space-y-2">
                                    <Label htmlFor="rev-quote" className="text-sm font-semibold text-slate-900">Signature Quote / Verification statement</Label>
                                    <div className="flex gap-2">
                                        <textarea
                                            id="rev-quote"
                                            value={signatureQuote}
                                            onChange={(e) => setSignatureQuote(e.target.value)}
                                            rows={4}
                                            placeholder="e.g. 'Evidence-based oncology research is critical to empowering patient choices and driving medical advancements.'"
                                            className="w-full p-3 border border-slate-200 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="rev-desc" className="text-sm font-semibold text-slate-900">Reviewer Bio / Description</Label>
                                    <textarea
                                        id="rev-desc"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows={4}
                                        placeholder="Enter the reviewer's profile biography, training summary, or certification details."
                                        className="w-full p-3 border border-slate-200 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            {/* Career Achievements - JSON list */}
                            <div className="space-y-4 pt-4 border-t border-slate-100">
                                <Label className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                                    <Award className="w-4 h-4 text-blue-600" />
                                    Reviewer Career History / Milestones
                                </Label>
                                
                                {/* Existing entries list */}
                                {career.length > 0 && (
                                    <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                                        {career.map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between gap-4 bg-white p-2 rounded-lg border border-slate-200">
                                                <span className="text-sm text-slate-700 font-medium pl-2">{item}</span>
                                                <Button 
                                                    type="button" 
                                                    variant="ghost" 
                                                    onClick={() => removeCareerItem(idx)}
                                                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full"
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add career entry form */}
                                <div className="flex gap-2">
                                    <Input
                                        value={newCareerItem}
                                        onChange={(e) => setNewCareerItem(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                addCareerItem();
                                            }
                                        }}
                                        placeholder="e.g. Residency in Oncology at AIIMS, 2012-2015"
                                        className="h-10 border-slate-200 focus-visible:ring-blue-600 text-slate-900 placeholder:text-slate-400 flex-1"
                                    />
                                    <Button 
                                        type="button" 
                                        onClick={addCareerItem}
                                        className="bg-slate-900 hover:bg-slate-800 text-white font-medium h-10"
                                    >
                                        Add Milestone
                                    </Button>
                                </div>
                                <p className="text-xs text-slate-400">Press Enter or click the button to add a career timeline milestone.</p>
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
                                    {editingReviewerId ? 'Save Changes' : 'Create Profile'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* List reviewers */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : reviewers.length === 0 ? (
                <div className="text-center p-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                    <User className="mx-auto h-12 w-12 text-slate-400" />
                    <h3 className="mt-4 text-lg font-bold text-slate-900">No reviewer profiles created</h3>
                    <p className="mt-1 text-sm text-slate-600">Create a reviewer profile to assign it to verified articles.</p>
                    <div className="mt-6">
                        <Button 
                            onClick={() => setIsFormOpen(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Create Your First Reviewer
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reviewers.map((reviewer) => {
                        let careerList: string[] = [];
                        try {
                            if (Array.isArray(reviewer.career)) {
                                careerList = reviewer.career;
                            } else if (reviewer.career && typeof reviewer.career === 'string') {
                                careerList = JSON.parse(reviewer.career);
                            }
                        } catch (e) {}

                        return (
                            <Card key={reviewer.id} className="border-slate-200 shadow-sm rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white flex flex-col justify-between">
                                <CardContent className="p-6 space-y-4">
                                    <div className="flex items-start gap-4">
                                        <div className="relative w-16 h-16 flex-shrink-0 rounded-full overflow-hidden border border-slate-100 bg-slate-50">
                                            {reviewer.image ? (
                                                <img src={reviewer.image} alt={reviewer.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-600 font-bold text-xl">
                                                    {reviewer.name.charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="space-y-1 min-w-0 flex-1">
                                            <h3 className="text-lg font-bold text-slate-900 truncate">{reviewer.name}</h3>
                                            {reviewer.occupation && (
                                                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                    <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                    <span className="truncate">{reviewer.occupation}</span>
                                                </div>
                                            )}
                                            {reviewer.officeLocation && (
                                                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                    <span className="truncate text-slate-500">Maps Pin Configured</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {reviewer.signatureQuote && (
                                        <div className="text-xs italic text-slate-500 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
                                            <Quote className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                            <p className="line-clamp-2">"{reviewer.signatureQuote}"</p>
                                        </div>
                                    )}

                                    {careerList.length > 0 && (
                                        <div className="space-y-1">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Milestones ({careerList.length})</span>
                                            <ul className="text-xs text-slate-600 list-disc pl-4 space-y-0.5">
                                                {careerList.slice(0, 2).map((item, index) => (
                                                    <li key={index} className="truncate">{item}</li>
                                                ))}
                                                {careerList.length > 2 && <li className="text-slate-400 italic">+{careerList.length - 2} more...</li>}
                                            </ul>
                                        </div>
                                    )}
                                </CardContent>
                                
                                <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/50 flex justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleEditClick(reviewer)}
                                        className="border-slate-200 hover:bg-slate-100 text-slate-700 h-9"
                                    >
                                        <Edit className="w-4 h-4 mr-1.5" />
                                        Edit
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleDelete(reviewer.id)}
                                        className="border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 h-9"
                                    >
                                        <Trash2 className="w-4 h-4 mr-1.5" />
                                        Delete
                                    </Button>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Map Picker Modal */}
            <MapPickerModal
                isOpen={isMapOpen}
                onClose={() => setIsMapOpen(false)}
                onSelectLocation={setOfficeLocation}
                apiKey={mapsKey}
                initialValue={officeLocation}
            />
        </div>
    );
}
