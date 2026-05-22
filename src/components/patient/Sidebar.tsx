"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard,
  FileText, 
  Hospital, 
  Calculator,
  HelpingHand, 
  LifeBuoy, 
  BookOpen, 
  User,
  ShieldCheck,
  X,
  Stethoscope
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const menuItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/patient/dashboard' },
  { label: 'Medical Profile', icon: Stethoscope, href: '/patient/registration' },
  { label: 'Reports', icon: FileText, href: '/patient/reports' },
  { label: 'Hospitals & Labs', icon: Hospital, href: '/patient/dashboard/hospitals-and-labs' },
  { label: 'Calculators', icon: Calculator, href: '/patient/dashboard/calculators' },
  { label: 'Support Scheme', icon: HelpingHand, href: '/patient/schemes' },
  { label: 'Help', icon: LifeBuoy, href: '/patient/support' },
  { label: 'Learn', icon: BookOpen, href: '/patient/learn' },
  { label: 'Profile', icon: User, href: '/patient/profile' },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 flex flex-col z-50 transition-transform duration-300 lg:translate-x-0 overflow-y-auto",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 bg-teal-600 rounded-lg flex items-center justify-center">
              <ShieldCheck className="text-white" size={20} />
            </div>
            <span className="font-bold text-xl text-gray-900">Heal Cancer</span>
          </Link>
          <button 
            onClick={onClose}
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>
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
    </>
  );
}
