import React from 'react';
import { Badge } from '@/components/ui/badge'; // Assuming shadcn or similar, or I'll make a simple span if not. Use simple span for now to be safe.
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

type BlogStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';

interface Props {
    status: BlogStatus;
    className?: string;
}

const statusConfig: Record<BlogStatus, { label: string; color: string }> = {
    DRAFT: { label: 'Draft', color: 'bg-gray-100 text-gray-800 border-gray-200' },
    PENDING_APPROVAL: { label: 'Pending Approval', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    APPROVED: { label: 'Approved', color: 'bg-green-100 text-green-800 border-green-200' },
    REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-800 border-red-200' },
    PUBLISHED: { label: 'Published', color: 'bg-blue-100 text-blue-800 border-blue-200' },
};

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export function BlogStatusBadge({ status, className }: Props) {
    const config = statusConfig[status] || statusConfig.DRAFT;

    return (
        <span
            className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                config.color,
                className
            )}
        >
            {config.label}
        </span>
    );
}
