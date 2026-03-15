"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TestCardData } from "./CancerTestCard";
import { DragDropTestBoard } from "./DragDropTestBoard";
import { DigitalPrescriptionPaper } from "./DigitalPrescriptionPaper";
import { AudioRecorder } from "./AudioRecorder";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Loader2, FileCheck, ExternalLink, Play, Download } from "lucide-react";
import Link from "next/link";
import { generatePrescription } from "@/actions/doctor/generate-prescription";

interface PrescriptionBuilderClientProps {
  assessment: any;
  doctor: any;
}

export function PrescriptionBuilderClient({ assessment, doctor }: PrescriptionBuilderClientProps) {
  const router = useRouter();
  const [selectedTests, setSelectedTests] = useState<TestCardData[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [successData, setSuccessData] = useState<{ pdfUrl: string, audioUrl: string } | null>(null);

  const handleDragStart = (e: React.DragEvent, test: TestCardData) => {
    e.dataTransfer.setData("testId", test.id);
    e.dataTransfer.setData("testData", JSON.stringify(test));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const testData = e.dataTransfer.getData("testData");
    if (testData) {
      const test = JSON.parse(testData) as TestCardData;
      if (!selectedTests.find(t => t.id === test.id)) {
        setSelectedTests([...selectedTests, test]);
      }
    }
  };

  const handleRemoveTest = (testId: string) => {
    setSelectedTests(selectedTests.filter(t => t.id !== testId));
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmit = async () => {
    if (selectedTests.length === 0) {
      alert("Please add at least one diagnostic test to the prescription.");
      return;
    }

    setIsSubmitting(true);
    try {
      let audioBase64 = "";
      if (audioBlob) {
        audioBase64 = await blobToBase64(audioBlob);
      }
      
      const result = await generatePrescription({
        riskAssessmentId: assessment.id,
        tests: selectedTests.map(t => ({
          id: t.id,
          name: t.name,
          category: t.category,
          description: t.description
        })),
        notes: `Clinical diagnostic plan generated for ${assessment.name}.`,
        audioBase64: audioBase64
      });

      if (result.success) {
        setSuccessData({
          pdfUrl: result.pdfUrl || "",
          audioUrl: result.audioUrl || ""
        });
      } else {
        alert(result.error || "Failed to finalize prescription.");
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="flex h-screen bg-white overflow-hidden items-center justify-center p-20">
        <div className="max-w-4xl w-full bg-slate-50 p-12 rounded-[2rem] border border-slate-200 shadow-2xl text-center space-y-8">
          <div className="bg-green-100 text-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
             <FileCheck className="h-10 w-10" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 mb-2">Prescription Finalized!</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Clinical Archive Created Successfully</p>
          </div>

          <div className="grid grid-cols-2 gap-8 mt-12">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4">
               <div className="bg-blue-50 p-4 rounded-xl text-blue-600">
                  <Download className="h-8 w-8" />
               </div>
               <div className="text-center">
                  <h3 className="font-bold text-slate-900">PDF Prescription</h3>
                  <p className="text-xs text-slate-400 mt-1">Ready for patient sharing</p>
               </div>
               <a href={successData.pdfUrl} target="_blank" rel="noopener noreferrer" className="w-full">
                  <Button className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-xl font-bold">
                    View & Download PDF
                  </Button>
               </a>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4">
               <div className="bg-orange-50 p-4 rounded-xl text-orange-600">
                  <Play className="h-8 w-8" />
               </div>
               <div className="text-center">
                  <h3 className="font-bold text-slate-900">Audio Instructions</h3>
                  <p className="text-xs text-slate-400 mt-1">Voice guidance saved</p>
               </div>
               {successData.audioUrl ? (
                 <audio controls className="w-full mt-2">
                    <source src={successData.audioUrl} type="audio/webm" />
                    Your browser does not support the audio element.
                 </audio>
               ) : (
                 <p className="text-xs text-slate-300 italic">No audio recorded</p>
               )}
            </div>
          </div>

          <div className="pt-8">
             <Button 
               variant="ghost" 
               onClick={() => router.push("/doctor/dashboard")}
               className="text-slate-500 hover:text-slate-900 font-bold flex items-center gap-2 mx-auto"
             >
               <ArrowLeft className="h-4 w-4" />
               Return to Dashboard
             </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Left Sidebar: Test Library */}
      <div className="w-80 flex-shrink-0">
        <DragDropTestBoard onDragStart={handleDragStart} />
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-4">
            <Link href="/doctor/dashboard">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="h-6 w-[1px] bg-slate-200"></div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Builder: {assessment.name}</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mt-1">
                Drafting Digital Prescription
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <Button 
               onClick={handleSubmit} 
               disabled={isSubmitting}
               className="bg-slate-900 hover:bg-black text-white px-6 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-slate-200"
             >
               {isSubmitting ? (
                 <Loader2 className="h-4 w-4 animate-spin text-white/50" />
               ) : (
                 <Save className="h-4 w-4" />
               )}
               Finalize Prescription
             </Button>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-12 bg-slate-100">
           <div className="max-w-[210mm] mx-auto space-y-12">
              <DigitalPrescriptionPaper 
                assessment={assessment}
                doctor={doctor}
                selectedTests={selectedTests}
                onRemoveTest={handleRemoveTest}
                onDrop={handleDrop}
              />

              <div className="max-w-[210mm] mx-auto mt-8">
                 <AudioRecorder 
                    onRecordingComplete={setAudioBlob}
                    onClear={() => setAudioBlob(null)}
                 />
              </div>

              <div className="h-20"></div> {/* Bottom spacing */}
           </div>
        </div>
      </div>
    </div>
  );
}
