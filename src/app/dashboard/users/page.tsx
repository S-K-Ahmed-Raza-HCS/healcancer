"use client";

import React, { useEffect, useState, useMemo } from "react";
import { 
  Loader2, 
  AlertCircle, 
  RefreshCw, 
  CheckCircle2, 
  UserCheck, 
  ShieldAlert,
  Globe,
  ExternalLink,
  Search,
  Filter,
  Shield,
  UserPlus
} from "lucide-react";
import { PasswordInput } from "@/components/ui/PasswordInput";

interface DashboardUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  role: string;
  country?: string | null;
  qualification?: string | null;
  experience?: number | null;
  mustChangePassword?: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  // Form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FOREIGN_ADMIN");
  const [country, setCountry] = useState("Nigeria");
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("");
  const [creatingStaff, setCreatingStaff] = useState(false);

  // Action feedback
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/dashboard/users");
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setFetchError("Access denied. Superadmin or administrator privileges are required.");
          return;
        }
        throw new Error(`Failed to load users (HTTP ${res.status})`);
      }
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Error fetching users:", err);
      setFetchError(err.message || "Failed to load users list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateStaff = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreatingStaff(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const payload: Record<string, any> = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password: password.trim(),
        role: role.trim().toUpperCase(),
      };

      if (role === "FOREIGN_ADMIN") {
        payload.country = country;
      }

      if (qualification.trim()) {
        payload.qualification = qualification.trim();
      }
      if (experience.trim()) {
        payload.experience = parseInt(experience.trim(), 10) || 0;
      }

      const res = await fetch("/api/dashboard/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to create user (HTTP ${res.status})`);
      }

      const roleLabel = role === "FOREIGN_ADMIN" ? `Regional Coordinator (${country} Desk)` : role;
      setActionSuccess(`Account for ${email} created with role ${roleLabel}.`);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setRole("FOREIGN_ADMIN");
      setCountry("Nigeria");
      setQualification("");
      setExperience("");

      // Refresh list
      fetchUsers();
    } catch (err: any) {
      console.error("Account creation failed:", err);
      setActionError(err.message || "Failed to create account.");
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string, newCountry?: string) => {
    setUpdatingUserId(userId);
    setActionError(null);
    setActionSuccess(null);

    try {
      const payload: Record<string, any> = { userId, role: newRole };
      if (newCountry) {
        payload.country = newCountry;
      }

      const res = await fetch("/api/dashboard/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to update user role (HTTP ${res.status})`);
      }

      const roleLabel = newRole === "FOREIGN_ADMIN" 
        ? `Regional Coordinator (${newCountry || "Assigned"} Desk)` 
        : newRole;
      setActionSuccess(`User updated to ${roleLabel}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole, country: newCountry ?? u.country } : u))
      );
    } catch (err: any) {
      console.error("Role update failed:", err);
      setActionError(err.message || "Failed to update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Filtered users list
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      const searchLower = searchQuery.toLowerCase().trim();
      const fullName = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
      const matchesSearch =
        !searchLower ||
        fullName.includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        (u.country && u.country.toLowerCase().includes(searchLower));
      return matchesRole && matchesSearch;
    });
  }, [users, roleFilter, searchQuery]);

  // Statistics counters
  const regionalCount = users.filter((u) => u.role === "FOREIGN_ADMIN").length;
  const adminCount = users.filter((u) => u.role === "ADMIN" || u.role === "SUPERADMIN").length;
  const doctorCount = users.filter((u) => u.role === "DOCTOR").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User, Staff & Regional Coordinator Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create clinical staff, administrators, and country-scoped Regional Coordinators (Nigeria & India desks).
          </p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-sm transition-colors disabled:opacity-50 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Role Summary Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Users</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{users.length}</p>
        </div>
        <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-rose-700">Regional Coordinators</p>
            <Globe className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <p className="text-xl font-bold text-rose-900 mt-0.5">{regionalCount}</p>
        </div>
        <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200/80 shadow-sm">
          <p className="text-xs font-semibold text-blue-700">Admins</p>
          <p className="text-xl font-bold text-blue-900 mt-0.5">{adminCount}</p>
        </div>
        <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200/80 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700">Doctors</p>
          <p className="text-xl font-bold text-emerald-900 mt-0.5">{doctorCount}</p>
        </div>
      </div>

      {/* Action Alerts */}
      {actionSuccess && (
        <div className="flex items-center gap-2 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm shadow-sm animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{actionError}</span>
        </div>
      )}

      {/* User / Staff Creation Form */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Create New Account
          </h2>
        </div>
        <form onSubmit={handleCreateStaff} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            name="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First Name (e.g. Dr. Amara)"
            className="p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last Name (e.g. Okafor)"
            className="p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Work Email (e.g. coordinator.nigeria@healcancer.org)"
            className="p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <PasswordInput
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Initial Password (min 6 chars)"
            className="p-2.5 text-sm border border-slate-200 rounded-xl w-full"
            required
          />
          <select
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="p-2.5 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            required
          >
            <option value="FOREIGN_ADMIN">🌍 Regional Coordinator (Foreign Admin)</option>
            <option value="DOCTOR">🩺 Doctor</option>
            <option value="NURSE">🧑‍⚕️ Nurse</option>
            <option value="LAB_OWNER">🔬 Lab Owner</option>
            <option value="ADMIN">🛡️ Hospital Admin</option>
          </select>

          {/* Assigned Region (Visible & Required for FOREIGN_ADMIN) */}
          {role === "FOREIGN_ADMIN" ? (
            <div className="flex flex-col justify-center">
              <select
                name="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="p-2.5 text-sm font-bold border-2 border-rose-300 bg-rose-50/60 text-rose-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              >
                <option value="Nigeria">🇳🇬 Assigned Desk: Nigeria</option>
                <option value="India">🇮🇳 Assigned Desk: India</option>
              </select>
            </div>
          ) : (
            <input
              name="qualification"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="Qualification (Optional: MBBS, MD...)"
              className="p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}

          {role === "FOREIGN_ADMIN" ? (
            <input
              name="qualification"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="Title / Qualification (e.g. Lead Oncology Coordinator)"
              className="p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          ) : (
            <input
              name="experience"
              type="number"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Experience Years (Optional)"
              className="p-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}

          <div className="md:col-span-2 flex items-center justify-end">
            <button
              type="submit"
              disabled={creatingStaff}
              className="w-full md:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 text-sm shadow-sm cursor-pointer"
            >
              {creatingStaff && <Loader2 className="w-4 h-4 animate-spin" />}
              {creatingStaff ? "Creating Account..." : "Create Account"}
            </button>
          </div>
        </form>

        {role === "FOREIGN_ADMIN" && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <Globe className="w-4 h-4 shrink-0 text-rose-500" />
            <span>
              <strong>Strict Region Jurisdiction:</strong> This coordinator will be restricted exclusively to their assigned <strong>{country} Desk</strong> and will only have access to patient risk checks originating from {country}.
            </span>
          </div>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, or country..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          >
            <option value="ALL">All Roles ({users.length})</option>
            <option value="FOREIGN_ADMIN">Regional Coordinators ({regionalCount})</option>
            <option value="ADMIN">Admins</option>
            <option value="DOCTOR">Doctors ({doctorCount})</option>
            <option value="NURSE">Nurses</option>
            <option value="LAB_OWNER">Lab Owners</option>
            <option value="USER">Standard Users</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-16 text-center text-gray-500">
            <Loader2 className="w-8 h-8 mx-auto mb-3 text-blue-600 animate-spin" />
            <p className="text-sm font-medium">Loading platform users...</p>
          </div>
        ) : fetchError ? (
          <div className="p-12 text-center text-red-600">
            <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-red-500" />
            <p className="text-base font-semibold">Unable to load users</p>
            <p className="text-sm text-red-500 mt-1 max-w-md mx-auto">{fetchError}</p>
            <button
              onClick={fetchUsers}
              className="mt-4 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <UserCheck className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No users match criteria.</p>
            <p className="text-sm">Try clearing your search query or role filter.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role & Region</th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Role & Region Management</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-100 to-slate-200 border border-slate-200/80 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0">
                        {u.firstName ? u.firstName.charAt(0) : u.email.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          <span>
                            {u.firstName || ""} {u.lastName || ""}
                            {!u.firstName && !u.lastName && "Unnamed User"}
                          </span>
                          {u.role === "FOREIGN_ADMIN" && (
                            <a
                              href="/regional/dashboard"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold inline-flex items-center gap-1 hover:underline bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/60"
                              title="Open Regional Dashboard"
                            >
                              <ExternalLink className="w-2.5 h-2.5" />
                              Regional Desk
                            </a>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 font-mono">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    <div className="flex flex-col gap-1 items-start">
                      <span
                        className={`px-2.5 py-1 inline-flex text-xs leading-4 font-semibold rounded-full items-center gap-1 ${
                          u.role === "SUPERADMIN"
                            ? "bg-purple-100 text-purple-800 border border-purple-200"
                            : u.role === "ADMIN"
                            ? "bg-blue-100 text-blue-800 border border-blue-200"
                            : u.role === "FOREIGN_ADMIN"
                            ? "bg-rose-100 text-rose-800 border border-rose-300 font-bold"
                            : u.role === "DOCTOR"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : u.role === "NURSE"
                            ? "bg-teal-100 text-teal-800 border border-teal-200"
                            : u.role === "LAB_OWNER"
                            ? "bg-orange-100 text-orange-800 border border-orange-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {u.role === "FOREIGN_ADMIN" && <Globe className="w-3 h-3 text-rose-600" />}
                        {u.role === "SUPERADMIN" && <Shield className="w-3 h-3 text-purple-600" />}
                        {u.role === "FOREIGN_ADMIN" ? "Regional Coordinator" : u.role}
                      </span>
                      {u.role === "FOREIGN_ADMIN" && (
                        <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 inline-flex items-center gap-1">
                          {u.country === "Nigeria" ? "🇳🇬 Nigeria Jurisdiction" : u.country === "India" ? "🇮🇳 India Jurisdiction" : `🌍 ${u.country || "Unassigned"}`}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {u.role !== "SUPERADMIN" ? (
                      <div className="flex items-center justify-end gap-2">
                        {u.role === "FOREIGN_ADMIN" && (
                          <select
                            value={u.country || "Nigeria"}
                            disabled={updatingUserId === u.id}
                            onChange={(e) => handleUpdateRole(u.id, "FOREIGN_ADMIN", e.target.value)}
                            className="text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-500 cursor-pointer disabled:opacity-50"
                            title="Assign Region Jurisdiction"
                          >
                            <option value="Nigeria">🇳🇬 Nigeria Desk</option>
                            <option value="India">🇮🇳 India Desk</option>
                          </select>
                        )}
                        <select
                          value={u.role}
                          disabled={updatingUserId === u.id}
                          onChange={(e) => {
                            const newRole = e.target.value;
                            const newCountry = newRole === "FOREIGN_ADMIN" ? (u.country || "Nigeria") : undefined;
                            handleUpdateRole(u.id, newRole, newCountry);
                          }}
                          className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50 hover:bg-slate-100 transition-colors"
                        >
                          <option value="FOREIGN_ADMIN">🌍 Regional Coordinator</option>
                          <option value="ADMIN">🛡️ Admin</option>
                          <option value="DOCTOR">🩺 Doctor</option>
                          <option value="NURSE">🧑‍⚕️ Nurse</option>
                          <option value="LAB_OWNER">🔬 Lab Owner</option>
                          <option value="USER">👤 Standard User</option>
                          <option value="PENDING">⏳ Pending Approval</option>
                        </select>
                        {updatingUserId === u.id && (
                          <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                        )}
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-purple-600 px-2.5 py-1 bg-purple-50 rounded-lg border border-purple-200">
                        Protected SuperAdmin
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
