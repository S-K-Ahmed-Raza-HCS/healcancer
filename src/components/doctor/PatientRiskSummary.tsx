"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Activity, AlertTriangle, Phone, Calendar } from "lucide-react";
import { format } from "date-fns";

interface PatientRiskSummaryProps {
  assessment: any;
}

export function PatientRiskSummary({ assessment }: PatientRiskSummaryProps) {
  const normalizedBucket = ["URGENT", "DANGEROUS"].includes(assessment.bucket?.toUpperCase())
    ? "HIGH"
    : assessment.bucket;

  const getRiskColor = (bucket: string) => {
    switch (bucket?.toUpperCase()) {
      case "HIGH": return "bg-red-100 text-red-700 border-red-200";
      case "MEDIUM": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "LOW": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <Card className="border-slate-200 bg-slate-50 shadow-none rounded-2xl overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
            <User className="h-6 w-6 text-slate-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold font-serif text-slate-900 leading-tight">{assessment.name}</h3>
            <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
              <span>{assessment.age} yrs</span>
              <span>•</span>
              <span>{assessment.gender}</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {assessment.phone}</span>
            </div>
          </div>
          <Badge className={`${getRiskColor(normalizedBucket)} px-3 py-1 rounded-full font-bold uppercase tracking-tight`}>
            {normalizedBucket}
          </Badge>
        </div>

        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 text-slate-900 font-bold mb-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <span>Reported Symptoms & Risk Factors</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {assessment.reasons && (assessment.reasons as string[]).map((reason, i) => (
                <Badge key={i} variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 font-medium">
                  {reason}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Risk Score</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-slate-900">{assessment.score || "N/A"}</span>
                  <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${Math.min(100, (assessment.score || 0) * 10)}%` }}></div>
                  </div>
                </div>
             </div>
             <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Assessment Date</p>
                <div className="flex items-center gap-2 text-slate-700 font-bold">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>{format(new Date(assessment.createdAt), "MMM d, yyyy")}</span>
                </div>
             </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
