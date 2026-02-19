'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, RefreshCcw, Loader2, X, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Doctor {
    id: string;
    name: string;
    email: string;
    qualification: string;
    experience: number;
    role: string;
    mustChangePassword: boolean;
    createdAt: string;
}

export default function DoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [resettingId, setResettingId] = useState<string | null>(null);
    const [tempPassword, setTempPassword] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const res = await fetch('/api/dashboard/doctors');
            if (res.ok) {
                const data = await res.json();
                setDoctors(data);
            }
        } catch (error) {
            console.error("Failed to fetch doctors", error);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (doctorId: string) => {
        if(!confirm("Are you sure you want to reset the password? This will generate a new temporary password.")) return;
        
        setResettingId(doctorId);
        try {
            const res = await fetch('/api/dashboard/doctors/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ doctorId })
            });
            const data = await res.json();
            if (res.ok) {
                setTempPassword(data.tempPassword);
                setShowModal(true);
                fetchDoctors(); 
            } else {
                alert(data.error || "Failed to reset password");
            }
        } catch (error) {
            console.error(error);
            alert("Error resetting password");
        } finally {
            setResettingId(null);
        }
    };

    return (
        <div className="space-y-6 container mx-auto max-w-7xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">Doctors</h1>
                    <p className="text-muted-foreground mt-1">Manage your medical staff and their access.</p>
                </div>
                <Link href="/dashboard/doctors/create">
                    <Button className="bg-primary hover:bg-primary/90 text-white shadow-md transition-all hover:-translate-y-0.5">
                        <Plus className="mr-2 h-4 w-4" /> Add New Doctor
                    </Button>
                </Link>
            </div>

            {/* Custom Modal for Password Reset */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-200 border border-gray-100">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <Check className="w-5 h-5 text-green-500" />
                                Password Reset Successful
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600">
                            Please copy the new temporary password below. The doctor will be required to change it upon their next login.
                        </p>
                        <div className="relative group">
                            <div className="p-4 bg-slate-100 rounded-lg text-center border border-slate-200 font-mono text-xl font-bold tracking-wider text-slate-800 break-all">
                                {tempPassword}
                            </div>
                            <Button 
                                size="icon" 
                                variant="ghost" 
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                    navigator.clipboard.writeText(tempPassword || "");
                                    alert("Copied directly to clipboard!");
                                }}
                            >
                                <Copy className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex justify-end pt-2">
                            <Button onClick={() => setShowModal(false)} className="w-full sm:w-auto">
                                Done
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-3">
                         <Loader2 className="w-8 h-8 animate-spin text-primary" /> 
                         <span className="text-sm font-medium">Loading doctors list...</span>
                    </div>
                ) : doctors.length === 0 ? (
                    <div className="p-16 text-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Plus className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No doctors found</h3>
                        <p className="text-gray-500 mt-1 max-w-sm mx-auto">Get started by adding your first doctor to the system.</p>
                        <Link href="/dashboard/doctors/create" className="mt-6 inline-block">
                            <Button variant="outline">Add Doctor</Button>
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b text-slate-500 font-medium whitespace-nowrap">
                                <tr>
                                    <th className="px-6 py-4">Name / Contact</th>
                                    <th className="px-6 py-4">Qualification</th>
                                    <th className="px-6 py-4">Experience</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {doctors.map((doctor) => (
                                    <tr key={doctor.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-900 text-base">{doctor.name}</span>
                                                <span className="text-slate-500 text-xs mt-0.5 font-mono">{doctor.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200">
                                                {doctor.qualification}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            <span className="font-medium">{doctor.experience}</span> <span className="text-xs text-gray-400">Yrs</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {doctor.mustChangePassword ? (
                                                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 flex w-fit gap-1 items-center">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                                    Reset Required
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex w-fit gap-1 items-center">
                                                     <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                    Active
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button 
                                                variant="ghost" 
                                                size="sm"
                                                className="text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                onClick={() => handleResetPassword(doctor.id)}
                                                disabled={resettingId === doctor.id}
                                            >
                                                {resettingId === doctor.id ? (
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                                ) : (
                                                    <RefreshCcw className="h-3.5 w-3.5 mr-1.5" />
                                                )}
                                                Reset Password
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
