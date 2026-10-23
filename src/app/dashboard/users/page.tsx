"use client";

import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle, RefreshCw, CheckCircle2, UserCheck, ShieldAlert } from "lucide-react";
import { PasswordInput } from "@/components/ui/PasswordInput";

interface DashboardUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  role: string;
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

  // Form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("DOCTOR");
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
        throw new Error(data.error || `Failed to create staff member (HTTP ${res.status})`);
      }

      setActionSuccess(`Staff account for ${email} created successfully.`);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setRole("DOCTOR");
      setQualification("");
      setExperience("");

      // Refresh list
      fetchUsers();
    } catch (err: any) {
      console.error("Staff creation failed:", err);
      setActionError(err.message || "Failed to create staff member.");
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    setUpdatingUserId(userId);
    setActionError(null);
    setActionSuccess(null);

    try {
      const res = await fetch("/api/dashboard/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to update user role (HTTP ${res.status})`);
      }

      setActionSuccess(`User role updated to ${newRole}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err: any) {
      console.error("Role update failed:", err);
      setActionError(err.message || "Failed to update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">User & Staff Management</h1>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {actionSuccess && (
        <div className="flex items-center gap-2 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Staff Creation Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Create New Staff (Doctor/Nurse/Lab)</h2>
        <form onSubmit={handleCreateStaff} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            name="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First Name"
            className="p-2 border rounded"
            required
          />
          <input
            name="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last Name"
            className="p-2 border rounded"
            required
          />
          <input
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="p-2 border rounded"
            required
          />
          <PasswordInput
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Temp Password"
            className="p-2 border rounded w-full"
            required
          />
          <select
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="p-2 border rounded"
            required
          >
            <option value="DOCTOR">Doctor</option>
            <option value="NURSE">Nurse</option>
            <option value="LAB_OWNER">Lab Owner</option>
          </select>
          <input
            name="qualification"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="Qualification (MD, BSC...)"
            className="p-2 border rounded"
          />
          <input
            name="experience"
            type="number"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="Experience (Years)"
            className="p-2 border rounded"
          />
          <button
            type="submit"
            disabled={creatingStaff}
            className="bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 py-2 inline-flex items-center justify-center gap-2"
          >
            {creatingStaff && <Loader2 className="w-4 h-4 animate-spin" />}
            {creatingStaff ? "Adding..." : "Add Staff Member"}
          </button>
        </form>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-16 text-center text-gray-500">
            <Loader2 className="w-8 h-8 mx-auto mb-3 text-blue-600 animate-spin" />
            <p className="text-sm font-medium">Loading users...</p>
          </div>
        ) : fetchError ? (
          <div className="p-12 text-center text-red-600">
            <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-red-500" />
            <p className="text-base font-semibold">Unable to load users</p>
            <p className="text-sm text-red-500 mt-1 max-w-md mx-auto">{fetchError}</p>
            <button
              onClick={fetchUsers}
              className="mt-4 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <UserCheck className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No users found.</p>
            <p className="text-sm">Created staff or registered users will appear here.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          {u.firstName || ""} {u.lastName || ""}
                          {!u.firstName && !u.lastName && "Unnamed User"}
                        </div>
                        <div className="text-sm text-slate-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        u.role === "SUPERADMIN"
                          ? "bg-purple-100 text-purple-800"
                          : u.role === "ADMIN"
                          ? "bg-blue-100 text-blue-800"
                          : u.role === "DOCTOR"
                          ? "bg-green-100 text-green-800"
                          : u.role === "NURSE"
                          ? "bg-teal-100 text-teal-800"
                          : u.role === "LAB_OWNER"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {u.role !== "SUPERADMIN" && (
                      <div className="flex justify-end space-x-2">
                        {u.role !== "ADMIN" && (
                          <button
                            type="button"
                            disabled={updatingUserId === u.id}
                            onClick={() => handleUpdateRole(u.id, "ADMIN")}
                            className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 px-3 py-1 rounded transition-colors disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            {updatingUserId === u.id && <Loader2 className="w-3 h-3 animate-spin" />}
                            Make Admin
                          </button>
                        )}
                        {u.role === "ADMIN" && (
                          <button
                            type="button"
                            disabled={updatingUserId === u.id}
                            onClick={() => handleUpdateRole(u.id, "PENDING")}
                            className="text-orange-600 hover:text-orange-900 hover:bg-orange-50 px-3 py-1 rounded transition-colors disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            {updatingUserId === u.id && <Loader2 className="w-3 h-3 animate-spin" />}
                            Revoke Admin
                          </button>
                        )}
                      </div>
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
