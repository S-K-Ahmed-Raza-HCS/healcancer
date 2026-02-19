'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CreateDoctorPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successData, setSuccessData] = useState<{ tempPassword: string; email: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            qualification: formData.get('qualification'),
            experience: formData.get('experience'),
            role: 'DOCTOR'
        };

        try {
            const res = await fetch('/api/dashboard/doctors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.error || 'Failed to create doctor');
            }

            setSuccessData({
                tempPassword: result.tempPassword,
                email: result.doctor.email
            });
            
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (successData) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <Alert className="bg-green-50 border-green-200 text-green-900">
                    <AlertTitle className="text-lg font-semibold flex items-center gap-2">
                        Success! Doctor Account Created
                    </AlertTitle>
                    <AlertDescription className="mt-2 text-green-800">
                        The doctor <strong>{successData.email}</strong> has been successfully registered.
                    </AlertDescription>
                </Alert>

                <Card className="border-green-200 shadow-lg">
                    <CardHeader className="bg-green-50/50 border-b border-green-100">
                        <CardTitle>Temporary Credentials</CardTitle>
                        <CardDescription>Share these credentials with the doctor securely.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-6">
                        <div className="space-y-1">
                            <Label className="text-muted-foreground">Email Address</Label>
                            <div className="font-medium text-lg select-all">{successData.email}</div>
                        </div>
                        <div className="space-y-1">
                            <Label className="text-muted-foreground">Temporary Password</Label>
                            <div className="p-4 bg-slate-100 rounded-md border text-center">
                                <code className="text-xl font-mono font-bold select-all tracking-wider text-slate-800">
                                    {successData.tempPassword}
                                </code>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                                * The doctor will be required to change this password immediately upon first login.
                            </p>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between bg-slate-50 border-t p-6">
                        <Button variant="outline" onClick={() => {
                            setSuccessData(null);
                            // Optional: clear form logic if needed, but easier to just mount new
                             window.location.reload();
                        }}>
                            Create Another
                        </Button>
                        <Link href="/dashboard/doctors">
                            <Button>Go to Doctors List</Button>
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6">
                <Link href="/dashboard/doctors" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back to Doctors
                </Link>
                <h1 className="text-3xl font-bold tracking-tight mt-2 text-gray-900">Add New Doctor</h1>
                <p className="text-gray-500 mt-1">Register a new medical professional to the system.</p>
            </div>

            {error && (
                <Alert variant="destructive" className="mb-6 animate-in slide-in-from-top-2">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card className="shadow-sm border-gray-200">
                <form onSubmit={handleSubmit}>
                    <CardHeader>
                        <CardTitle>Doctor Details</CardTitle>
                        <CardDescription>
                            Enter the personal and professional details of the doctor.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-gray-700">Full Name</Label>
                            <Input id="name" name="name" placeholder="Dr. Sarah Johnson" required className="bg-gray-50/50" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-gray-700">Email Address</Label>
                            <Input id="email" name="email" type="email" placeholder="sarah.johnson@hospital.com" required className="bg-gray-50/50" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <Label htmlFor="qualification" className="text-gray-700">Qualification</Label>
                                <Input id="qualification" name="qualification" placeholder="MBBS, MD Cardiology" required className="bg-gray-50/50" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="experience" className="text-gray-700">Experience (Years)</Label>
                                <Input id="experience" name="experience" type="number" min="0" placeholder="5" required className="bg-gray-50/50" />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-gray-50/50 border-t flex justify-end gap-3 p-6">
                        <Link href="/dashboard/doctors">
                            <Button variant="outline" type="button">Cancel</Button>
                        </Link>
                        <Button type="submit" disabled={loading} className="min-w-[120px]">
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" /> Create Account
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
