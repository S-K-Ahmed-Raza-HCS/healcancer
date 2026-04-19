"use client";

import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Activity, 
  ClipboardCheck, 
  ChevronRight, 
  User, 
  Calendar,
  Scale
} from "lucide-react";
import { format } from "date-fns";

interface PatientAssessmentSidebarProps {
  assessment: any;
}

export function PatientAssessmentSidebar({ assessment }: PatientAssessmentSidebarProps) {
  const getRiskColor = (bucket: string) => {
    switch (bucket?.toUpperCase()) {
      case "URGENT": return "bg-red-50 text-red-700 border-red-100";
      case "HIGH": return "bg-orange-50 text-orange-700 border-orange-100";
      case "MEDIUM": return "bg-yellow-50 text-yellow-700 border-yellow-100";
      case "LOW": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      default: return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getRiskIcon = (bucket: string) => {
    switch (bucket?.toUpperCase()) {
      case "URGENT": return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case "HIGH": return <Activity className="h-5 w-5 text-orange-500" />;
      case "MEDIUM": return <Scale className="h-5 w-5 text-yellow-500" />;
      default: return <ClipboardCheck className="h-5 w-5 text-emerald-500" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-slate-200 shadow-sm animate-in slide-in-from-right">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-slate-100 p-2 rounded-lg">
            <User className="h-5 w-5 text-slate-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 leading-tight">Patient Context</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Clinical Analysis Summary</p>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${getRiskColor(assessment.bucket)} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            {getRiskIcon(assessment.bucket)}
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider opacity-60">Risk Bucket</p>
              <p className="text-sm font-black">{assessment.bucket}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-wider opacity-60">Score</p>
            <p className="text-lg font-black leading-none">{assessment.score || 0}</p>
          </div>
        </div>
      </div>

      {/* Factors List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        <style jsx>{`
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { 
            background-color: #e2e8f0; 
            border-radius: 10px; 
          }
        `}</style>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Contributing Factors</h4>
            <Badge variant="outline" className="text-[10px] font-bold py-0">{assessment.reasons?.length || 0} hits</Badge>
          </div>

          <div className="space-y-3">
            {assessment.reasons && (assessment.reasons as string[]).map((reason, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors group">
                <div className="mt-0.5 shrink-0">
                  <div className="h-2 w-2 rounded-full bg-slate-200 group-hover:bg-blue-400 transition-colors" />
                </div>
                <p className="text-[13px] font-medium text-slate-700 leading-relaxed">
                  {reason}
                </p>
              </div>
            ))}

            {(!assessment.reasons || assessment.reasons.length === 0) && (
              <div className="text-center py-10 opacity-30 grayscale italic">
                <ClipboardCheck className="h-10 w-10 mx-auto mb-2" />
                <p className="text-sm font-bold">No critical factors found</p>
              </div>
            )}
          </div>
        </section>

        {/* Quick Stats */}
        <section className="pt-6 border-t border-slate-50 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Demographics</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Age</p>
              <p className="text-sm font-bold text-slate-700">{assessment.age} Years</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Gender</p>
              <p className="text-sm font-bold text-slate-700 capitalize">{assessment.gender.toLowerCase()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
             <Calendar className="h-3 w-3" />
             <span>Assessed on {format(new Date(assessment.createdAt), "MMM d, yyyy")}</span>
          </div>
        </section>
      </div>
      
      {/* Footer Hint */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
          Verify data with patient during checkout
        </p>
      </div>
    </div>
  );
}
