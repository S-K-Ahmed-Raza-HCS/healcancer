"use client";

import { useState } from "react";
import { Search, Users, Calculator, ExternalLink, Calendar, Shield } from "lucide-react";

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

interface SakhiDataClientProps {
  initialData: {
    users: SakhiUser[];
    calculatorData: SakhiCalculatorData[];
  };
}

export default function SakhiDataClient({ initialData }: SakhiDataClientProps) {
  const [activeTab, setActiveTab] = useState<"users" | "calculators">("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [userIdFilter, setUserIdFilter] = useState<string | null>(null);

  const users = initialData.users || [];
  const calculators = initialData.calculatorData || [];

  // Filter users based on search
  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter calculators based on search and userIdFilter
  const filteredCalculators = calculators.filter(
    (c) => {
      const matchesSearch = c.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.userId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesUserFilter = userIdFilter ? c.userId === userIdFilter : true;
      return matchesSearch && matchesUserFilter;
    }
  );

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const [viewRawJson, setViewRawJson] = useState(false);

  const formatKey = (key: string) => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/[_-]/g, " ")
      .trim()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const formatValue = (value: any): string => {
    if (value === true || value === "true") return "Yes";
    if (value === false || value === "false") return "No";
    if (typeof value === "object" && value !== null) {
      if (Array.isArray(value)) {
        return value.join(", ");
      }
      return JSON.stringify(value);
    }
    return String(value);
  };

  const renderKeyValueGrid = (data: Record<string, any>, accentColor: "pink" | "teal") => {
    if (!data || Object.keys(data).length === 0) {
      return <p className="text-sm text-slate-500 italic">No data available</p>;
    }

    const isPink = accentColor === "pink";

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {Object.entries(data).map(([key, val]) => (
          <div
            key={key}
            className={`p-3 rounded-xl border transition-colors ${
              isPink 
                ? "bg-pink-50/30 border-pink-100/50 hover:bg-pink-50/70" 
                : "bg-teal-50/30 border-teal-100/50 hover:bg-teal-50/70"
            }`}
          >
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {formatKey(key)}
            </span>
            <span className={`block text-sm font-semibold mt-1 ${isPink ? "text-pink-950" : "text-teal-950"}`}>
              {formatValue(val)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header and stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-pink-500 to-rose-600 p-6 rounded-2xl text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-pink-100 text-sm font-medium uppercase tracking-wider">Sakhi Registered Users</p>
            <p className="text-4xl font-extrabold mt-1">{users.length}</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl">
            <Users size={32} className="text-white" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 rounded-2xl text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm font-medium uppercase tracking-wider">Calculator Runs</p>
            <p className="text-4xl font-extrabold mt-1">{calculators.length}</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl">
            <Calculator size={32} className="text-white" />
          </div>
        </div>
      </div>

      {/* Tabs and Search Controls */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-lg self-start">
          <button
            onClick={() => {
              setActiveTab("users");
              setSearchQuery("");
            }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "users" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Users ({filteredUsers.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("calculators");
              setSearchQuery("");
            }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "calculators" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Calculator Data ({filteredCalculators.length})
          </button>
        </div>

        <div className="relative max-w-md w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder={activeTab === "users" ? "Search users by name, email, or role..." : "Search runs by type or user ID..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-shadow"
          />
        </div>
      </div>

      {/* Active User Filter Banner */}
      {userIdFilter && activeTab === "calculators" && (
        <div className="bg-pink-50 border border-pink-100 p-3 rounded-lg flex items-center justify-between text-xs text-pink-700">
          <span>Showing calculator runs for user: <strong>{userIdFilter}</strong></span>
          <button
            onClick={() => setUserIdFilter(null)}
            className="underline hover:text-pink-900 cursor-pointer font-bold"
          >
            Clear Filter (Show All)
          </button>
        </div>
      )}

      {/* Tables/Lists */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {activeTab === "users" ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User Details</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered At</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-slate-500 text-sm">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{u.fullName}</div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-pink-100 text-pink-800">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-left text-xs text-slate-400 font-mono">
                        {u.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button
                          onClick={() => {
                            setUserIdFilter(u.id);
                            setActiveTab("calculators");
                          }}
                          className="text-pink-600 hover:text-pink-800 font-medium inline-flex items-center gap-1 cursor-pointer bg-pink-50 hover:bg-pink-100 px-3 py-1 rounded-md transition-colors"
                        >
                          View Runs
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Calculator Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Calculated At</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredCalculators.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500 text-sm">
                      No calculator runs found.
                    </td>
                  </tr>
                ) : (
                  filteredCalculators.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800 capitalize">
                          {c.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono">
                        {c.userId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button
                          onClick={() => setSelectedItem(c)}
                          className="text-pink-600 hover:text-pink-850 font-medium inline-flex items-center gap-1 cursor-pointer bg-pink-50 hover:bg-pink-100 px-3 py-1 rounded-md transition-colors"
                        >
                          View Details <ExternalLink size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal for Calculator Run */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-100 flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 capitalize">{selectedItem.type} Calculator Details</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {selectedItem.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewRawJson(!viewRawJson)}
                  className="text-slate-600 hover:text-slate-950 text-xs font-semibold bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  {viewRawJson ? "Show Simplified" : "Show Raw JSON"}
                </button>
                <button
                  onClick={() => {
                    setSelectedItem(null);
                    setViewRawJson(false);
                  }}
                  className="text-slate-400 hover:text-slate-650 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Inputs Given</h4>
                {viewRawJson ? (
                  <pre className="bg-slate-900 text-pink-400 p-4 rounded-xl text-xs overflow-x-auto font-mono">
                    {JSON.stringify(selectedItem.inputs, null, 2)}
                  </pre>
                ) : (
                  renderKeyValueGrid(selectedItem.inputs, "pink")
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Output Results</h4>
                {viewRawJson ? (
                  <pre className="bg-slate-900 text-teal-400 p-4 rounded-xl text-xs overflow-x-auto font-mono">
                    {JSON.stringify(selectedItem.results, null, 2)}
                  </pre>
                ) : (
                  renderKeyValueGrid(selectedItem.results, "teal")
                )}
              </div>

              <div className="text-xs text-slate-400 flex items-center gap-4 border-t border-slate-100 pt-4">
                <span className="flex items-center gap-1">
                  <Calendar size={12} /> Run on: {formatDate(selectedItem.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Shield size={12} /> User Link: {selectedItem.userId}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
