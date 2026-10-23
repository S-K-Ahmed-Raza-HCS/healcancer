"use client";

import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle, RefreshCw, ShieldAlert, ArrowLeft } from "lucide-react";
import Link from "next/link";
import SakhiDataClient from "@/components/dashboard/SakhiDataClient";

interface SakhiUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

interface SakhiCalculatorData {
  id: string;
  userId: string;
  type: string;
  inputs: Record<string, any>;
  results: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export default function SakhiDataPage() {
  const [data, setData] = useState<{ users: SakhiUser[]; calculatorData: SakhiCalculatorData[] }>({
    users: [],
    calculatorData: [],
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    setErrorMsg(null);
    setIsForbidden(false);

    try {
      const res = await fetch("/api/dashboard-data");

      if (res.status === 401 || res.status === 403) {
        setIsForbidden(true);
        setErrorMsg("Access Denied: Superadmin privileges are required to access this resource.");
        return;
      }

      if (!res.ok) {
        let message = `Failed to fetch data from Sakhi Care API (HTTP ${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson && (errJson.message || errJson.error)) {
            message = errJson.message || errJson.error;
          }
        } catch {
          // ignore non-json error responses
        }
        throw new Error(message);
      }

      const json = await res.json();
      if (json && json.data) {
        setData({
          users: Array.isArray(json.data.users) ? json.data.users : [],
          calculatorData: Array.isArray(json.data.calculatorData) ? json.data.calculatorData : [],
        });
      } else {
        setData({ users: [], calculatorData: [] });
      }
    } catch (err: any) {
      console.error("[SAKHI_DATA_PAGE_FETCH_ERROR]", err);
      setErrorMsg(err.message || "Failed to fetch data from Sakhi Care API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sakhi Care API Integration</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Backend-to-backend data proxy retrieving registration and calculator submissions
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {isForbidden ? (
        <div className="bg-white border border-red-200 rounded-xl p-8 text-center max-w-lg mx-auto shadow-sm">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-gray-900 mb-1">Access Restricted</h2>
          <p className="text-sm text-gray-600 mb-6">
            You must be a verified Superadmin to access the Sakhi Care API integration. Your current role does not have permission to view upstream patient and calculator records.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      ) : loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center shadow-sm">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-600">Connecting to Sakhi Care proxy...</p>
        </div>
      ) : (
        <>
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  API Sync Issue
                </p>
                <p className="mt-1 opacity-90">{errorMsg}</p>
              </div>
              <button
                onClick={fetchDashboardData}
                className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded text-xs font-semibold transition-colors flex-shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          <SakhiDataClient initialData={data} />
        </>
      )}
    </div>
  );
}
