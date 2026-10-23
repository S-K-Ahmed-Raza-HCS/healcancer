"use client";

import React, { useEffect, useState } from "react";
import { Users, Database, MessageSquare, Activity, Loader2, RefreshCw } from "lucide-react";

interface DashboardStats {
  userCount: number;
  recordCount: number;
  inquiryCount: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Administrative Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time platform statistics from local PostgreSQL</p>
        </div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Users */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Registered Users</h3>
            <p className="text-3xl font-extrabold text-slate-900 mt-2">
              {loading && !stats ? (
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              ) : (
                stats?.userCount ?? "--"
              )}
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100">
            <Users className="w-6 h-6" />
          </div>
        </div>
        
        {/* Data Records */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Data Records</h3>
            <p className="text-3xl font-extrabold text-slate-900 mt-2">
              {loading && !stats ? (
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              ) : (
                stats?.recordCount ?? "--"
              )}
            </p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100">
            <Database className="w-6 h-6" />
          </div>
        </div>

        {/* Contact Inquiries */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Contact Inquiries</h3>
            <p className="text-3xl font-extrabold text-slate-900 mt-2">
              {loading && !stats ? (
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              ) : (
                stats?.inquiryCount ?? "--"
              )}
            </p>
          </div>
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center border border-purple-100">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-slate-400" />
          <h3 className="text-base font-bold text-slate-900">System Activity & Operations</h3>
        </div>
        <p className="text-sm text-slate-500">
          All administrative records and contact inquiries are synchronized with the local PostgreSQL database engine (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">healcancer_test</code>).
        </p>
      </div>
    </div>
  );
}
