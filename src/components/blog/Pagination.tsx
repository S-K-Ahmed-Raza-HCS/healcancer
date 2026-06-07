import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
}

export function Pagination({ currentPage, totalPages }: PaginationProps) {
    if (totalPages <= 1) return null;

    const getPageUrl = (page: number) => {
        return `/blogs?page=${page}`;
    };

    // Generate page numbers to display
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
    }

    return (
        <div className="flex items-center justify-center gap-2 py-12 border-t border-gray-100 max-w-[1200px] mx-auto px-6">
            {/* Previous button */}
            {currentPage > 1 ? (
                <Link
                    href={getPageUrl(currentPage - 1)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                    aria-label="Previous page"
                >
                    <ChevronLeft className="w-5 h-5" />
                </Link>
            ) : (
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-100 text-gray-300 cursor-not-allowed">
                    <ChevronLeft className="w-5 h-5" />
                </span>
            )}

            {/* Page numbers */}
            <div className="flex items-center gap-1.5">
                {pages.map((page) => {
                    const isActive = page === currentPage;
                    return (
                        <Link
                            key={page}
                            href={getPageUrl(page)}
                            className={cn(
                                "inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold transition-all duration-200",
                                isActive
                                    ? "bg-slate-900 text-white shadow-sm shadow-slate-900/10"
                                    : "border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                            )}
                        >
                            {page}
                        </Link>
                    );
                })}
            </div>

            {/* Next button */}
            {currentPage < totalPages ? (
                <Link
                    href={getPageUrl(currentPage + 1)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                    aria-label="Next page"
                >
                    <ChevronRight className="w-5 h-5" />
                </Link>
            ) : (
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-100 text-gray-300 cursor-not-allowed">
                    <ChevronRight className="w-5 h-5" />
                </span>
            )}
        </div>
    );
}
