'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, LogOut, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ChangePasswordPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleLogout = async (redirectTarget: string = '/staff/login') => {
        try {
            await fetch('/api/auth/signout', { method: 'POST' });
        } catch (e) {
            console.error("Logout error:", e);
        }
        window.location.href = redirectTarget;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const newPassword = formData.get('newPassword') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/doctor/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newPassword, confirmPassword })
            });

            if (res.ok) {
                 await handleLogout('/staff/login?passwordUpdated=true');
            } else {
                const data = await res.json();
                setError(data.error || "Failed to update password");
                setLoading(false);
            }
        } catch (err) {
            setError("Something went wrong");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-lg border-red-200">
                <CardHeader className="bg-red-50/50 border-b border-red-100">
                    <div className="flex items-center gap-2 text-red-600 mb-2">
                        <Lock className="w-5 h-5" />
                        <span className="font-semibold text-sm uppercase tracking-wide">Security Alert</span>
                    </div>
                    <CardTitle>Change Password Required</CardTitle>
                    <CardDescription>
                        For your security, you must change your temporary password before proceeding to the dashboard.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4 pt-6">
                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <div className="relative">
                                <Input id="newPassword" name="newPassword" type={showNewPassword ? "text" : "password"} required minLength={6} className="pr-10" />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                >
                                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <div className="relative">
                                <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} required minLength={6} className="pr-10" />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t bg-slate-50/50 p-6">
                         <Button variant="ghost" type="button" onClick={() => handleLogout()}>
                            <LogOut className="mr-2 h-4 w-4" /> Sign Out
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Updating..." : "Update Password"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
