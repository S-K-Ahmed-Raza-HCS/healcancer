'use client';

import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Menu, LogOut } from 'lucide-react';

export function DashboardShell({ 
    children, 
    role 
}: { 
    children: React.ReactNode; 
    role: string;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleSignOut = async () => {
        try {
            await fetch('/api/auth/signout', { method: 'POST' });
        } catch (e) {
            console.error("Sign out error:", e);
        }
        window.location.href = '/staff/login';
    };

    return (
        <div className="flex h-screen bg-slate-50">
            <Sidebar 
                role={role} 
                isOpen={sidebarOpen} 
                onClose={() => setSidebarOpen(false)} 
            />

            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                {/* Header */}
                <header className="flex items-center justify-between px-4 md:px-6 py-4 bg-white shadow-sm border-b border-slate-200 z-30">
                    <div className="flex items-center gap-3">
                        <button 
                            className="md:hidden text-gray-500 hover:text-gray-700 focus:outline-none"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="text-xl font-semibold text-gray-800 hidden md:block">Overview</h2>
                         <h2 className="text-xl font-semibold text-gray-800 md:hidden">Admin</h2>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-gray-500 capitalize hidden sm:inline-block">Role: {role}</span>
                        <button 
                            onClick={handleSignOut}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-red-600 transition-colors cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out
                        </button>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6 scroll-smooth">
                    {children}
                </main>
            </div>
        </div>
    );
}
