"use client";

import { useState, useRef, useEffect } from "react";
import { User, LogOut, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function ProfileDropdown({ textColor }: { textColor: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();
  
  const user = session?.user;
  // @ts-ignore
  const role = user?.role || "USER";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-10 h-10 rounded-full border-2 border-slate-200/40 hover:border-pink-500 transition-colors ${textColor} bg-slate-100/10 overflow-hidden shadow-sm`}
      >
        {user?.image ? (
          <img src={user.image} alt={user.name || "User"} className="w-full h-full object-cover" />
        ) : (
          <User className="w-5 h-5 opacity-90" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-52 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] py-2 z-50 border border-slate-100 transform transition-all duration-200 origin-top-right">
          
          {role === "PATIENT" ? (
            <Link 
              href="/patient/dashboard" 
              className="flex items-center px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-pink-600 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <LayoutDashboard className="w-4 h-4 mr-3 opacity-70" />
              Dashboard
            </Link>
          ) : (
            <Link 
              href="/profile" 
              className="flex items-center px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-pink-600 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <User className="w-4 h-4 mr-3 opacity-70" />
              My Profile
            </Link>
          )}

          <div className="h-px bg-slate-100 my-1" />
          <button 
             onClick={() => {
               setIsOpen(false);
               signOut({ callbackUrl: "/" });
             }}
             className="w-full flex items-center px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-3 opacity-70" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
