'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, LogIn, Stethoscope, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getUserRole } from '@/actions/auth';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const passwordUpdated = searchParams.get('passwordUpdated');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        try {
            const res = await signIn('credentials', {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                setError("Invalid email or password");
                setLoading(false);
            } else {
                try {
                    const role = await getUserRole(email);
                    
                    let dashboardPath = '/';
                    if (role === 'DOCTOR') dashboardPath = '/doctor/dashboard';
                    else if (role === 'NURSE') dashboardPath = '/nurse/dashboard';
                    else if (role === 'LAB_OWNER') dashboardPath = '/lab/dashboard';

                    // Use window.location.href for a more reliable redirect that refreshes the session/middleware
                    setLoading(false); // Stop loading before the browser starts navigating
                    window.location.href = dashboardPath;
                } catch (roleError) {
                    console.error("Role lookup failed:", roleError);
                    // Fallback to home if role lookup fails but sign-in succeeded
                    window.location.href = '/';
                }
            }
        } catch (err) {
            setError("Something went wrong");
            setLoading(false);
        }
    };


    return (
        <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
            <CardHeader className="space-y-1 text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
                    <LogIn className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl font-bold">Staff Portal</CardTitle>
                <CardDescription>
                    Enter your credentials to access your dashboard
                </CardDescription>

            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    {passwordUpdated && (
                        <Alert className="bg-green-50 text-green-700 border-green-200">
                            <CheckCircle className="h-4 w-4" />
                            <AlertDescription>
                                Password updated successfully. Please log in with your new password.
                            </AlertDescription>
                        </Alert>
                    )}
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" placeholder="name@hospital.com" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <Input id="password" name="password" type={showPassword ? "text" : "password"} required className="pr-10" />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" type="submit" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {loading ? "Signing in..." : "Sign In"}
                    </Button>
                </CardFooter>
            </form>
            <div className="bg-slate-50 p-4 text-center text-xs text-muted-foreground rounded-b-lg border-t">
                Doctor Portal • Hospital Management System
            </div>
        </Card>
    );
}

export default function DoctorLoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <Suspense fallback={<div className="text-center">Loading...</div>}>
                <LoginForm />
            </Suspense>
        </div>
    );
}
