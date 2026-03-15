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
      className="bg-white shadow-2xl rounded-sm mx-auto overflow-hidden border border-slate-200"
      style={{ width: "210mm", minHeight: "297mm", padding: "20mm" }}
      onDragOver={handleDragOver}
      onDrop={onDrop}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-10 pb-8 border-b-2 border-slate-900">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 overflow-hidden rounded-2xl">
            <img 
              src="/images/Heal Cancer Support logo.png" 
              alt="Heal Cancer Support Logo"
              className="object-cover h-full w-full"
            />
          </div>
          <div>
             <h1 className="text-2xl font-black uppercase tracking-tighter text-slate-900">HEAL CANCER</h1>
             <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Advanced Oncology Center</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-bold text-slate-900">Dr. {doctor.firstName} {doctor.lastName}</h2>
          <p className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{doctor.qualification}</p>
          <p className="text-[11px] text-slate-500 mt-1">Reg No: MC-{doctor.id.slice(-6).toUpperCase()}</p>
        </div>
      </div>

      {/* Patient Section */}
      <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 mb-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 bg-slate-900 text-white font-black text-[9px] uppercase tracking-widest rounded-bl-lg">
          Clinical Summary
        </div>
        <div className="grid grid-cols-2 gap-8">
           <div className="space-y-4">
              <div>
                <Label className="text-[9px] uppercase font-black text-slate-400">Patient Name</Label>
                <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">{assessment.name}</p>
              </div>
              <div className="flex gap-4">
                 <div className="flex-1">
                    <Label className="text-[9px] uppercase font-black text-slate-400">Age / Gender</Label>
                    <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">{assessment.age} / {assessment.gender}</p>
                 </div>
                 <div className="flex-1">
                    <Label className="text-[9px] uppercase font-black text-slate-400">Contact</Label>
                    <p className="font-bold text-slate-900 border-b border-slate-200 pb-1">{assessment.phone}</p>
                 </div>
              </div>
           </div>
           <div>
              <Label className="text-[9px] uppercase font-black text-slate-400">Triage Assessment</Label>
              <div className="mt-1 flex flex-wrap gap-1.5">
                 <Badge variant="outline" className="bg-white border-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-md">
                   {assessment.bucket} Risk
                 </Badge>
                 {assessment.reasons && (assessment.reasons as string[]).slice(0, 3).map((r, i) => (
                    <Badge key={i} variant="outline" className="bg-white border-slate-200 text-slate-400 font-medium px-2 py-0.5 rounded-md">
                       {r}
                    </Badge>
                 ))}
              </div>
              <p className="text-[10px] text-slate-500 mt-3 italic leading-relaxed">
                 * Based on patient self-assessment and nurse triage data.
              </p>
           </div>
        </div>
      </div>

      {/* Symbol */}
      <div className="flex items-center gap-4 mb-8">
         <span className="text-4xl font-serif font-black text-slate-900 italic">Rx</span>
         <div className="h-[2px] flex-1 bg-slate-900"></div>
      </div>

      {/* Main Prescription Area */}
      <div className="min-h-[140mm] space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 border-l-4 border-slate-900 pl-3">Recommended Diagnostic Tests</h3>
          
          {selectedTests.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50 text-slate-300">
               <ClipboardCheck className="h-10 w-10 mb-2 opacity-20" />
               <p className="text-sm font-bold opacity-30">Drag tests from left panel to here</p>
            </div>
          ) : (
            <div className="space-y-3">
               {selectedTests.map((test, index) => (
                 <div key={test.id} className="group relative bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex items-start gap-4">
                    <span className="text-xs font-black text-slate-300 mt-1">{index + 1}.</span>
                    <div className="flex-1">
                       <h4 className="font-bold text-slate-900 uppercase text-xs tracking-tight">{test.name}</h4>
                       <p className="text-[11px] text-slate-500 font-medium mt-1">{test.description}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onRemoveTest(test.id)}
                      className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white shadow-sm border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-10 border-t border-slate-100">
         <div className="flex justify-between items-end">
            <div className="space-y-1.5">
               <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold">
                  <MapPin className="h-3 w-3" /> 123 Medical Dr, Clinical Heights, NY
               </div>
               <div className="flex items-center gap-4 text-[10px] text-slate-500 font-bold">
                  <span className="flex items-center gap-1.5"><Phone className="h-3 w-3" /> +1 (555) 000-1234</span>
                  <span className="flex items-center gap-1.5"><Mail className="h-3 w-3" /> central@healcancer.com</span>
               </div>
               <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold">
                  <Globe className="h-3 w-3" /> www.healcancer.com
               </div>
            </div>
            <div className="text-center w-48">
               <div className="h-12 border-b-2 border-slate-900 border-dotted mb-2"></div>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">Dr. {doctor.firstName} {doctor.lastName}</p>
               <p className="text-[8px] text-slate-400 font-bold">(Digital Signature)</p>
            </div>
         </div>
      </div>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode, className?: string }) {
  return <label className={`block mb-0.5 ${className}`}>{children}</label>;
}
