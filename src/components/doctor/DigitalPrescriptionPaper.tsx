"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { X, User, Phone, MapPin, Globe, Mail, ClipboardCheck } from "lucide-react";
import { TestCardData } from "./CancerTestCard";
import { PatientRiskSummary } from "./PatientRiskSummary";

interface DigitalPrescriptionPaperProps {
  assessment: any;
  doctor: any;
  selectedTests: TestCardData[];
  onRemoveTest: (testId: string) => void;
  onDrop: (e: React.DragEvent) => void;
}

export function DigitalPrescriptionPaper({ assessment, doctor, selectedTests, onRemoveTest, onDrop }: DigitalPrescriptionPaperProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div 
      className="prescription-layout print-mount p-6 sm:p-10 lg:p-[15mm] bg-white shadow-2xl rounded-sm mx-auto overflow-hidden border border-slate-200 flex flex-col"
      style={{ maxWidth: "210mm", width: "100%", minHeight: "297mm" }}
      onDragOver={handleDragOver}
      onDrop={onDrop}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4 pb-4 border-b-2 border-slate-900">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 overflow-hidden rounded-2xl">
            <img 
              src="/images/Heal Cancer Support logo.png" 
              alt="Heal Cancer Support Logo"
              className="object-cover h-full w-full"
            />
          </div>
          <div>
             <h1 className="text-xl font-black uppercase tracking-tighter text-slate-900">HEAL CANCER</h1>
             <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">Advanced Oncology Center</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-sm font-black text-slate-900">Dr. {doctor.firstName} {doctor.lastName}</h2>
          <p className="text-[9px] font-bold text-slate-500 uppercase">{doctor.qualification}</p>
          <p className="text-[8px] font-bold text-slate-400 mt-0.5 tracking-wider font-mono">ID: {doctor.id.slice(-6).toUpperCase()}</p>
        </div>
      </div>

      {/* Patient Section - High Density Banner */}
      <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-200 mb-4 relative">
        <div className="grid grid-cols-12 gap-4 items-center">
           <div className="col-span-3 border-r border-slate-200 pr-4">
              <Label className="text-[7px] uppercase font-black text-slate-400 tracking-widest">Patient Details</Label>
              <p className="font-black text-slate-900 text-xs truncate uppercase">{assessment.name}</p>
              <p className="text-[9px] font-bold text-slate-500 mt-0.5">{assessment.age}Y • {assessment.gender}</p>
           </div>
           
           <div className="col-span-9 relative">
              <div className="flex items-center justify-between mb-1.5">
                 <Label className="text-[7px] uppercase font-black text-slate-400 tracking-widest">Clinical Justification & Triage</Label>
                 <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black text-slate-900 bg-slate-200 px-1.5 py-0.5 rounded leading-none">
                      {assessment.bucket} RISK
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 italic">SCORE: {assessment.score || 0}</span>
                 </div>
              </div>
              <div className="columns-3 gap-x-4 space-y-1 mt-1">
                 {assessment.reasons && (assessment.reasons as string[]).map((r, i) => (
                    <div key={i} className="flex items-start gap-1.5 break-inside-avoid">
                       <div className="h-0.5 w-0.5 rounded-full bg-slate-900 shrink-0 mt-1" />
                       <span className="text-[7.5px] font-bold text-slate-600 leading-tight italic uppercase tracking-tight" title={r}>{r}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* Symbol */}
      <div className="flex items-center gap-4 mb-4">
         <span className="text-3xl font-serif font-black text-slate-900 italic">Rx</span>
         <div className="h-[2px] flex-1 bg-slate-900"></div>
      </div>

      {/* Main Prescription Area */}
      <div className="flex-1 space-y-4">
        <div className="space-y-3 relative z-10">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900 border-b border-slate-900 pb-1">Recommended Diagnostic Tests</h3>
          
          {selectedTests.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50 text-slate-300">
               <ClipboardCheck className="h-10 w-10 mb-2 opacity-20" />
               <p className="text-sm font-bold opacity-30">Drag tests from left panel to here</p>
            </div>
          ) : (
            <div className="space-y-0">
               {selectedTests.map((test, index) => (
                  <div key={test.id} className="group relative bg-white border-b border-slate-100 py-2.5 flex items-start gap-4 hover:bg-slate-50/50 transition-colors">
                     <span className="text-[10px] font-black text-slate-900 w-5 tabular-nums text-right">{index + 1}.</span>
                     <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-10">
                           <h4 className="font-black text-slate-900 uppercase text-[10px] tracking-tight truncate">{test.name}</h4>
                           <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest shrink-0">{test.category}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 font-bold mt-0.5 leading-tight">{test.description}</p>
                     </div>
                     <Button 
                       variant="ghost" 
                       size="icon" 
                       onClick={() => onRemoveTest(test.id)}
                       className="opacity-0 group-hover:opacity-100 h-5 w-5 rounded-full bg-white shadow-sm border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-opacity no-print shrink-0"
                     >
                       <X className="h-2 w-2" />
                     </Button>
                  </div>
               ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer - Professional Structured Block */}
      <div className="mt-8 pt-6 border-t-[3px] border-slate-900">
         <div className="grid grid-cols-12 gap-8 items-end">
            <div className="col-span-8 flex gap-8">
               <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[8px] text-slate-900 font-black uppercase tracking-widest">
                     <MapPin className="h-3 w-3 text-slate-400" /> Clinical Address
                  </div>
                  <p className="text-[9px] font-bold text-slate-500 pl-5">123 Medical Dr, Clinical Heights, NY</p>
               </div>
               <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[8px] text-slate-900 font-black uppercase tracking-widest">
                     <Mail className="h-3 w-3 text-slate-400" /> Contact Support
                  </div>
                  <p className="text-[9px] font-bold text-slate-500 pl-5">central@healcancer.com</p>
               </div>
            </div>
            <div className="col-span-4 text-center">
               <div className="h-10 border-b border-slate-400 border-dashed mb-1.5 flex items-end justify-center pb-1">
                  <span className="text-[10px] font-serif italic text-slate-400 opacity-50">Dr. {doctor.firstName[0]}. {doctor.lastName}</span>
               </div>
               <p className="text-[9px] font-black uppercase tracking-tighter text-slate-900">Digital Validation</p>
               <p className="text-[7px] text-slate-400 font-black uppercase tracking-widest mt-0.5">Verified Oncologist Record</p>
            </div>
         </div>
         <div className="mt-6 flex justify-between items-center text-[7px] font-black text-slate-300 uppercase tracking-[0.4em]">
            <span>Heal Cancer Support System</span>
            <span>Document Ref: HC-TX-${assessment.id.slice(0, 8).toUpperCase()}</span>
         </div>
      </div>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode, className?: string }) {
  return <label className={`block mb-0.5 ${className}`}>{children}</label>;
}
