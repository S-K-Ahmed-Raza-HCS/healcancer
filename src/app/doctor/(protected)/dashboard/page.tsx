import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { LogOut, User, Stethoscope, GraduationCap, Clock, Mail, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { SignOutButton } from "./SignOutButton";
import { RiskAssessmentList } from "@/components/doctor/RiskAssessmentList";

export default async function DoctorDashboard() {
    const session = await auth();

    if (!session || !session.user) {
        redirect("/staff/login");
    }

    // @ts-ignore
    const userId = session.user.id;

    const user = await prisma.user.findUnique({
        where: { id: userId }
    });

    const patientHistory = await prisma.patientHistory.findMany({
        include: { patient: true },
        orderBy: { createdAt: 'desc' },
        take: 10
    });

    const riskAssessments = await prisma.riskAssessment.findMany({
        where: {
            status: { in: [1, 2] }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    if (!user || user.role !== "DOCTOR") {
        return <div className="p-8 text-center text-red-500">Doctor profile not found or unauthorized.</div>;
    }

    const doctorName = `${user.firstName} ${user.lastName}`;

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <header className="bg-white border-b shadow-sm sticky top-0 z-30">
                <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <h1 className="text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
                        <Stethoscope className="w-5 h-5 sm:w-6 sm:h-6" /> 
                        <span className="hidden xs:inline">Doctor Portal</span>
                        <span className="xs:hidden">Portal</span>
                    </h1>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground bg-slate-100 py-1.5 px-3 rounded-full">
                            <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span className="font-medium max-w-[80px] sm:max-w-none truncate">{doctorName}</span>
                        </div>
                        <SignOutButton />
                    </div>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Welcome Section */}
                    <div className="space-y-1 sm:space-y-2">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Dashboard</h2>
                        <p className="text-sm sm:text-base text-muted-foreground">
                            Welcome back, {user.firstName}. Here is your profile overview.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Profile Details Card */}
                        <Card className="shadow-md border-t-4 border-t-primary md:col-span-2">
                            <CardHeader className="p-4 sm:p-6 pb-2">
                                <CardTitle className="text-lg sm:text-xl font-bold">Professional Profile</CardTitle>
                                <CardDescription className="text-xs sm:text-sm font-medium">Your registered details in the hospital system.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:gap-6 sm:grid-cols-2 p-4 sm:p-6">
                                <div className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="p-2 sm:p-2.5 bg-white rounded-lg shadow-sm text-primary">
                                        <User className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                                        <p className="text-lg font-semibold text-gray-900">{doctorName}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Email Address</p>
                                        <p className="text-lg font-semibold text-gray-900">{user.email}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                                        <GraduationCap className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Qualification</p>
                                        <p className="text-lg font-semibold text-gray-900">{user.qualification}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                                        <Clock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Experience</p>
                                        <p className="text-lg font-semibold text-gray-900">{user.experience} Years</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100 sm:col-span-2">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Joined On</p>
                                        <p className="text-lg font-semibold text-gray-900">
                                            {new Date(user.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>

                            </CardContent>
                        </Card>
                    </div>

                    {/* Risk Assessment Section */}
                    <div className="pt-4">
                        <RiskAssessmentList assessments={riskAssessments} />
                    </div>

                    {/* Patient History Section */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold tracking-tight text-gray-900 leading-none">Patient Records</h3>
                            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200">
                                Recent 10 Cases
                            </span>
                        </div>

                        {/* Desktop Table View */}
                        <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">ID</th>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Patient Name</th>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Age / Gender</th>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Submission Type</th>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Status</th>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Date</th>
                                            <th className="px-6 py-4 font-bold text-slate-900 uppercase tracking-wider text-[11px] text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {patientHistory.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground font-medium">
                                                    No patient records found.
                                                </td>
                                            </tr>
                                        ) : (
                                            patientHistory.map((record) => (
                                                <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-primary">
                                                        {record.patient?.patientId || "N/A"}
                                                    </td>
                                                    <td className="px-6 py-4 font-black text-slate-900">
                                                        {record.patientName || "Unknown"}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 font-medium whitespace-nowrap">
                                                        {record.age} yrs / {record.gender}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-100 text-blue-800 capitalize">
                                                            {record.submissionType.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black capitalize
                                                            ${record.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                                                              record.status === 'in_review' ? 'bg-purple-100 text-purple-800' : 
                                                              'bg-green-100 text-green-800'}`}>
                                                            {record.status.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                                        {new Date(record.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link href={`/doctor/treatment/${record.id}`}>
                                                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-white gap-2 font-bold px-4">
                                                                <Stethoscope className="w-4 h-4" /> Create Plan
                                                            </Button>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Mobile Card View */}
                        <div className="lg:hidden flex flex-col gap-4">
                            {patientHistory.length === 0 ? (
                                <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-muted-foreground font-medium shadow-sm">
                                    No patient records found.
                                </div>
                            ) : (
                                patientHistory.map((record) => (
                                    <div key={record.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-black text-slate-900 text-lg leading-tight">{record.patientName || "Unknown"}</h4>
                                                <p className="text-xs font-black text-primary mt-1">{record.patient?.patientId || "ID: N/A"}</p>
                                            </div>
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider
                                                ${record.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 
                                                  record.status === 'in_review' ? 'bg-purple-100 text-purple-800 border border-purple-200' : 
                                                  'bg-green-100 text-green-800 border border-green-200'}`}>
                                                {record.status.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase">Age / Gender</p>
                                                <p className="text-sm font-bold text-slate-700">{record.age} yrs / {record.gender}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase">Date</p>
                                                <p className="text-sm font-bold text-slate-700">{new Date(record.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <div className="col-span-2">
                                                <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Submission Type</p>
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-black bg-blue-50 text-blue-700 border border-blue-100 capitalize">
                                                    {record.submissionType.replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>

                                        <Link href={`/doctor/treatment/${record.id}`} className="block">
                                            <Button className="w-full h-11 font-black bg-primary hover:bg-primary/90 text-white shadow-lg shadow-blue-100">
                                                <Stethoscope className="w-4 h-4 mr-2" />
                                                Create Plan
                                            </Button>
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
