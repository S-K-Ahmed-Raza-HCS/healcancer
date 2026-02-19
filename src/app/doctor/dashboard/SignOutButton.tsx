'use client';

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
    return (
        <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: '/doctor/login' })}>
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
        </Button>
    );
}
