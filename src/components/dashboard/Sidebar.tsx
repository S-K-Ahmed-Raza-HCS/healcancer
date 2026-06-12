'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Database, FileText, CheckSquare, X, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  role: string;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: ['SUPERADMIN', 'ADMIN', 'PENDING']
    },
    {
      href: "/dashboard/users",
      label: "Users",
      icon: Users,
      roles: ['SUPERADMIN']
    },
    {
      href: "/dashboard/data",
      label: "Records",
      icon: Database,
      roles: ['SUPERADMIN', 'ADMIN', 'PENDING']
    },
    {
      href: "/dashboard/blogs",
      label: "Blogs",
      icon: FileText,
      roles: ['SUPERADMIN', 'ADMIN'],
      excludePaths: ['/dashboard/blogs/approvals', '/dashboard/blogs/contributors']
    },
    {
      href: "/dashboard/blogs/contributors",
      label: "Contributors",
      icon: Users,
      roles: ['SUPERADMIN', 'ADMIN']
    },
    {
      href: "/dashboard/blogs/approvals",
      label: "Approvals",
      icon: CheckSquare,
      roles: ['SUPERADMIN']
    },
    {
      href: "/dashboard/doctors",
      label: "Doctors",
      icon: Users,
      roles: ['SUPERADMIN']
    },
    {
      href: "/dashboard/sakhi-data",
      label: "Sakhi Care Data",
      icon: ShieldCheck,
      roles: ['SUPERADMIN']
    },
    {
      href: "/dashboard/contacts",
      label: "Contact Inquiries",
      icon: FileText,
      roles: ['SUPERADMIN', 'ADMIN']
    }
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-100 shadow-xl md:shadow-none transition-transform duration-200 ease-in-out border-r border-slate-200",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-blue-600">Admin</h1>
          <button onClick={onClose} className="md:hidden text-slate-500 hover:text-slate-700">
            <X size={24} />
          </button>
        </div>
        
        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-89px)]">
          {navItems.map((item) => {
             // Basic role check
             if (!item.roles.includes(role)) return null;
             
             // Strict check for pending users - they typically have limited access, 
             // but here we just follow the array. 
             // Note: The Layout usually blocks pending users entirely, but if they get here, filter applies.

             const isExcluded = (item as any).excludePaths?.some((path: string) => pathname.startsWith(path));
             const active = isActive(item.href) && 
                           (item.href !== '/dashboard' || pathname === '/dashboard') &&
                           !isExcluded;

             return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose()} // Close on navigate (mobile)
                className={cn(
                  "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors font-medium",
                  active 
                    ? "bg-blue-600 text-white shadow-sm"         // Active: Blue bg, White text
                    : "text-slate-600 hover:bg-slate-200 hover:text-slate-900" // Inactive: Slate text, Hover Slate-200
                )}
              >
                <item.icon size={20} className={cn(active ? "text-white" : "text-slate-500 group-hover:text-slate-900")} />
                <span>{item.label}</span>
              </Link>
             );
          })}
        </nav>
      </aside>
    </>
  );
}
