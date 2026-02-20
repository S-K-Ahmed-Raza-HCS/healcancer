import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from 'next/link';
import { ArrowLeft, Save, AlertCircle, FileText, Image as ImageIcon, User, Calendar, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import TreatmentForm from "./TreatmentForm"; 
import ClinicalSummary from "./ClinicalSummary";

export default async function TreatmentConsolePage({ params }: { params: Promise<{ id: string }> }) {
    const SHOW_RAW_DATA = false;
    const session = await auth();
    // @ts-ignore
    await session; // Wait for session if needed, though auth() is async

    // @ts-ignore
    if (!session || session.user.role !== 'DOCTOR') {
        redirect("/doctor/login");
    }

    const { id: historyId } = await params;

    const patientHistory = await prisma.patientHistory.findUnique({
        where: { id: historyId },
        include: {
            patient: true
        }
    });

    if (!patientHistory) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h1 className="text-2xl font-bold text-gray-800">Record Not Found</h1>
                <p className="text-muted-foreground mb-6">The patient history record you are looking for does not exist.</p>
                <Link href="/doctor/dashboard">
                    <Button variant="outline">Back to Dashboard</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-white overflow-hidden">
            {/* Left Panel: Patient Context & OCR (30%) */}
            <div className="w-[30%] border-r bg-slate-50 flex flex-col h-full">
                <div className="p-4 border-b bg-white flex items-center gap-3 shadow-sm z-10">
                    <Link href="/doctor/dashboard">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="font-bold text-gray-900 truncate">{patientHistory.patientName}</h2>
                        <p className="text-xs text-muted-foreground">
                            {patientHistory.age} yrs • {patientHistory.gender}
                        </p>
                    </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* NEW: AI Clinical Summary (Lazy Loaded) */}
                    <div className="space-y-2">
                         <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">AI Insights</h3>
                         <ClinicalSummary historyId={historyId} />
                    </div>

                    {/* Submission Details */}
                    <Card className="shadow-sm">
                        <CardHeader className="py-3 px-4 bg-blue-50/50 border-b">
                            <CardTitle className="text-sm font-medium flex items-center gap-2 text-blue-700">
                                <FileText className="w-4 h-4" /> Submission Info
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 text-sm space-y-2">
                             <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">Type:</div>
                                <div className="font-medium capitalize">{patientHistory.submissionType.replace('_', ' ')}</div>
                                <div className="text-muted-foreground">Date:</div>
                                <div>{new Date(patientHistory.createdAt).toLocaleDateString()}</div>
                                <div className="text-muted-foreground">Status:</div>
                                <div className="capitalize">{patientHistory.status.replace('_', ' ')}</div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* OCR Text Extraction */}
                    {SHOW_RAW_DATA && (
                    <Card className="shadow-sm border-indigo-100">
                        <CardHeader className="py-3 px-4 bg-indigo-50/50 border-b border-indigo-100">
                            <CardTitle className="text-sm font-medium flex items-center gap-2 text-indigo-700">
                                <FileText className="w-4 h-4" /> OCR Extracted Text
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 bg-white">
                            {patientHistory.ocrRawExtractedText ? (
                                <div className="text-xs font-mono text-gray-700 whitespace-pre-wrap bg-slate-50 p-3 rounded border">
                                    {patientHistory.ocrRawExtractedText}
                                </div>
                            ) : (
                                <div className="text-sm text-muted-foreground italic text-center py-4">
                                    No OCR text extracted available for this record.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    )}

                    {/* Images (Placeholder if URLs exist in JSON) */}
                   {SHOW_RAW_DATA && (
                   <Card className="shadow-sm">
                        <CardHeader className="py-3 px-4 bg-slate-100 border-b">
                             <CardTitle className="text-sm font-medium flex items-center gap-2 text-gray-700">
                                <ImageIcon className="w-4 h-4" /> Uploaded Files
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4">
                             {/* Logic to parse JSON and show images roughly */}
                             <p className="text-xs text-muted-foreground mb-2">Original prescription images:</p>
                             <div className="grid grid-cols-2 gap-2">
                                {/* Simplified rendering for now, assuming array of strings if JSON */}
                                {/* In a real scenario, map over cloudinaryUrls */}
                                <div className="aspect-square bg-slate-200 rounded flex items-center justify-center text-xs text-muted-foreground">
                                    [Image 1]
                                </div>
                                <div className="aspect-square bg-slate-200 rounded flex items-center justify-center text-xs text-muted-foreground">
                                    [Image 2]
                                </div>
                             </div>
                        </CardContent>
                   </Card>
                   )}
                </div>
            </div>

            {/* Right Panel: Treatment Form (70%) */}
            <div className="w-[70%] h-full flex flex-col bg-slate-50/30">
                <div className="p-4 border-b bg-white shadow-sm flex items-center justify-between z-10">
                   <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Stethoscope className="w-5 h-5 text-primary" /> Create Treatment Plan
                   </h1>
                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                       <User className="w-4 h-4" /> Dr. {session.user.name}
                   </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-3xl mx-auto">
                        <TreatmentForm historyId={historyId} patientId={patientHistory.patientId} />
                    </div>
                </div>
            </div>
        </div>
    );
}
