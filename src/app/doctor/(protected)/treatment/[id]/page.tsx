"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle, FileText, Image as ImageIcon, User, Stethoscope, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TreatmentForm from "./TreatmentForm"; 
import ClinicalSummary from "./ClinicalSummary";

interface PatientHistoryRecord {
  id: string;
  patientId: string;
  patientName: string;
  age: number;
  gender: string;
  submissionType: string;
  status: string;
  createdAt: string;
  ocrRawExtractedText?: string | null;
  patient?: {
    patientId?: string;
  };
}

export default function TreatmentConsolePage() {
  const SHOW_RAW_DATA = false;
  const params = useParams();
  const router = useRouter();
  const historyId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [patientHistory, setPatientHistory] = useState<PatientHistoryRecord | null>(null);

  useEffect(() => {
    if (!historyId) return;

    let isMounted = true;
    const fetchTreatmentContext = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const res = await fetch(`/api/doctor/treatment/${historyId}`);
        if (res.status === 401) {
          router.push("/staff/login");
          return;
        }
        if (res.status === 404) {
          if (isMounted) setNotFound(true);
          return;
        }
        if (!res.ok) {
          throw new Error(`Failed to load patient history record (HTTP ${res.status})`);
        }
        const data = await res.json();
        if (isMounted) {
          setPatientHistory(data.patientHistory || null);
        }
      } catch (err: any) {
        console.error("Treatment context error:", err);
        if (isMounted) setError(err.message || "Failed to load treatment context.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTreatmentContext();
    return () => { isMounted = false; };
  }, [historyId, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50 p-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-slate-600 font-semibold text-sm">Opening Oncology Treatment Console...</p>
      </div>
    );
  }

  if (notFound || !patientHistory) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50 p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800">Record Not Found</h1>
        <p className="text-muted-foreground mb-6 max-w-sm">The patient history record you are looking for does not exist in the hospital registry.</p>
        <Link href="/doctor/dashboard">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50 p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-gray-800">Error Loading Record</h1>
        <p className="text-muted-foreground mb-6 max-w-sm">{error}</p>
        <Link href="/doctor/dashboard">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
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
                <p className="text-xs text-muted-foreground mb-2">Original prescription images:</p>
                <div className="grid grid-cols-2 gap-2">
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
            <User className="w-4 h-4" /> Oncologist Console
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
