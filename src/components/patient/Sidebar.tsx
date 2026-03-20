"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Milestone, 
  FileText, 
  Pill, 
  CircleDollarSign, 
  Hospital, 
  MessageSquare, 
  ShieldCheck, 
  GraduationCap, 
  UserCircle 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/patient/dashboard' },
  { label: 'My Journey', icon: Milestone, href: '/patient/journey' },
  { label: 'Reports', icon: FileText, href: '/patient/reports' },
  { label: 'Medicines', icon: Pill, href: '/patient/medicines' },
  { label: 'Costs', icon: CircleDollarSign, href: '/patient/costs' },
  { label: 'Hospitals & Labs', icon: Hospital, href: '/patient/facilities' },
  { label: 'Support', icon: MessageSquare, href: '/patient/support' },
  { label: 'Scheme Help', icon: ShieldCheck, href: '/patient/schemes' },
  { label: 'Learn', icon: GraduationCap, href: '/patient/learn' },
  { label: 'Profile', icon: UserCircle, href: '/patient/profile' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 flex flex-col z-40 overflow-y-auto">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 bg-teal-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl text-gray-900">Heal Cancer</span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                isActive 
                  ? "bg-teal-50 text-teal-700 shadow-sm" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-colors",
                isActive ? "text-teal-600" : "text-gray-400 group-hover:text-gray-900"
              )} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-50 mt-auto">
        <div className="bg-gradient-to-br from-teal-500 to-emerald-600 p-4 rounded-2xl text-white">
          <p className="text-xs font-medium opacity-80 mb-1">Premium Plan</p>
          <p className="text-sm font-bold mb-3">Priority Support Active</p>
          <button className="w-full bg-white/20 hover:bg-white/30 transition-colors py-2 rounded-lg text-xs font-bold backdrop-blur-sm">
            Manage Subscription
          </button>
        </div>
      </div>
    </aside>
  );
}
