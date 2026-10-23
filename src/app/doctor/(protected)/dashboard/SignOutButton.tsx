'use client';

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
    const handleSignOut = async () => {
        try {
            await fetch('/api/auth/signout', { method: 'POST' });
        } catch (e) {
            console.error("Sign out error:", e);
        }
        window.location.href = '/staff/login';
    };

    return (
        <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
        </Button>
    );
}
