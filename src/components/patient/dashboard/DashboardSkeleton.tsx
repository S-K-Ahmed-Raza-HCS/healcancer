import React from 'react';

export function DashboardSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {/* Summary Card Skeleton */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 flex flex-col md:flex-row items-center gap-10">
        <div className="h-32 w-32 bg-gray-100 rounded-full shrink-0"></div>
        <div className="flex-1 space-y-4">
          <div className="h-10 bg-gray-100 rounded-xl w-3/4 mx-auto md:mx-0"></div>
          <div className="flex justify-center md:justify-start gap-3">
            <div className="h-6 bg-gray-100 rounded-full w-24"></div>
            <div className="h-6 bg-gray-100 rounded-full w-24"></div>
            <div className="h-6 bg-gray-100 rounded-full w-24"></div>
          </div>
          <div className="h-6 bg-gray-50 rounded-lg w-2/3 mx-auto md:mx-0"></div>
        </div>
      </div>

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-64 bg-gray-100 rounded-[2.5rem] border border-gray-50"></div>
        ))}
      </div>

      {/* Insight Strip Skeleton */}
      <div className="h-20 bg-gray-50/50 rounded-3xl border border-gray-100"></div>
    </div>
  );
}
