"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PrescriptionBuilderClient } from "@/components/doctor/PrescriptionBuilderClient";
import { Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function PrescriptionPage() {
  const params = useParams();
  const router = useRouter();
  const riskId = params?.riskId as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [assessment, setAssessment] = useState<any>(null);
  const [doctor, setDoctor] = useState<any>(null);

  useEffect(() => {
    if (!riskId) return;

    let isMounted = true;
    const fetchPrescriptionContext = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const res = await fetch(`/api/doctor/prescription/${riskId}`);
        if (res.status === 401) {
          router.push("/staff/login");
          return;
        }
        if (res.status === 404) {
          if (isMounted) setNotFound(true);
          return;
        }
        if (!res.ok) {
          throw new Error(`Failed to load prescription context (HTTP ${res.status})`);
        }
        const data = await res.json();
        if (isMounted) {
          setAssessment(data.assessment);
          setDoctor(data.doctor || { firstName: "Doctor", lastName: "", qualification: "Oncologist" });
        }
      } catch (err: any) {
        console.error("Prescription context error:", err);
        if (isMounted) setError(err.message || "Failed to load prescription data.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPrescriptionContext();
    return () => { isMounted = false; };
  }, [riskId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-slate-600 font-semibold text-sm">Preparing Digital Prescription Console...</p>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Assessment Not Found</h1>
        <p className="text-muted-foreground mb-6 max-w-sm">
          The requested risk screening assessment could not be located in the clinical database.
        </p>
        <Link href="/doctor/dashboard">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Doctor Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-gray-800 mb-1">Unable to Load Prescription</h1>
        <p className="text-muted-foreground mb-6 max-w-sm">{error || "Could not retrieve clinical assessment data."}</p>
        <Link href="/doctor/dashboard">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <PrescriptionBuilderClient
      assessment={assessment}
      doctor={doctor}
    />
  );
}
