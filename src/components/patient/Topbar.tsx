"use client";

import React from 'react';
import { Search, Plus, Pill, MessageSquare, AlertTriangle, Bell, User, Menu } from 'lucide-react';
import { useSession } from "next-auth/react";

interface TopbarProps {
  onMenuClick?: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 bg-white/80 backdrop-blur-md border-b border-gray-100 z-40 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sm:gap-6 transition-all duration-300 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-lg shrink-0"
        >
          <Menu size={22} />
        </button>
        
        <div className="flex-1 max-w-xl hidden sm:block">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-600 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search reports..."
              className="w-full bg-gray-50/50 border border-gray-100 rounded-xl py-2 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-2 border-r border-gray-100 pr-4 mr-1">
          <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
            <Plus size={18} className="text-teal-600" />
            <span>Upload</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
            <Pill size={18} className="text-emerald-600" />
            <span>Reorder</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
            <MessageSquare size={18} className="text-blue-600" />
            <span>Ask Navigator</span>
          </button>
        </div>

        <button className="bg-red-50 text-red-600 p-2.5 rounded-xl hover:bg-red-100 transition-all animate-pulse-subtle group relative" title="Emergency Help">
          <AlertTriangle size={22} className="group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-600 rounded-full border-2 border-white"></span>
        </button>

        <button className="bg-gray-50 text-gray-600 p-2.5 rounded-xl hover:bg-gray-100 transition-all relative">
          <Bell size={20} />
          <span className="absolute top-2 right-2.5 h-2 w-2 bg-teal-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="flex items-center gap-3 ml-2 border-l border-gray-100 pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[120px]">
              {user?.name || "Patient User"}
            </p>
            <p className="text-[10px] text-gray-500 font-medium">
              {(user as any)?.patientId || "HCS-12345678"}
            </p>
          </div>
          <div className="h-10 w-10 bg-gradient-to-br from-teal-500 to-blue-500 rounded-xl flex items-center justify-center text-white shadow-md overflow-hidden">
            {(user as any)?.image ? (
              <img src={(user as any).image} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <User size={20} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
