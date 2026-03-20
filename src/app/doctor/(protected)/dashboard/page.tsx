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
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-primary flex items-center gap-2">
                        <Stethoscope className="w-6 h-6" /> Doctor Portal
                    </h1>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-slate-100 py-1.5 px-3 rounded-full">
                            <User className="w-4 h-4" />
                            <span className="font-medium">{doctorName}</span>
                        </div>
                        <SignOutButton />
                    </div>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-6 py-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Welcome Section */}
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h2>
                        <p className="text-muted-foreground">
                            Welcome back, {user.firstName}. Here is your profile overview.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Profile Details Card */}
                        <Card className="shadow-md border-t-4 border-t-primary md:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-xl">Professional Profile</CardTitle>
                                <CardDescription>Your registered details in the hospital system.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6 sm:grid-cols-2">
                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                                        <User className="w-5 h-5" />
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
                        <h3 className="text-xl font-bold tracking-tight text-gray-900">Patient Records</h3>
                        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 border-b">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold text-gray-900">ID</th>
                                            <th className="px-6 py-4 font-semibold text-gray-900">Patient Name</th>
                                            <th className="px-6 py-4 font-semibold text-gray-900">Age / Gender</th>
                                            <th className="px-6 py-4 font-semibold text-gray-900">Submission Type</th>
                                            <th className="px-6 py-4 font-semibold text-gray-900">Status</th>
                                            <th className="px-6 py-4 font-semibold text-gray-900">Date</th>
                                            <th className="px-6 py-4 font-semibold text-gray-900 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {patientHistory.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                                                    No patient records found.
                                                </td>
                                            </tr>
                                        ) : (
                                            patientHistory.map((record) => (
                                                <tr key={record.id} className="hover:bg-slate-50/50">
                                                    <td className="px-6 py-4 font-medium text-primary">
                                                        {record.patient?.patientId || "N/A"}
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-gray-900">
                                                        {record.patientName || "Unknown"}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {record.age} yrs / {record.gender}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                                                            {record.submissionType.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                            ${record.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                                                              record.status === 'in_review' ? 'bg-purple-100 text-purple-800' : 
                                                              'bg-green-100 text-green-800'}`}>
                                                            {record.status.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {new Date(record.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link href={`/doctor/treatment/${record.id}`}>
                                                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-white gap-2">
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
                    </div>
                </div>
            </main>
        </div>
    );
}
