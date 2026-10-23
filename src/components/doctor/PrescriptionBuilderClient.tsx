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
import { PatientAssessmentSidebar } from "./PatientAssessmentSidebar";
import { Info, Printer } from "lucide-react";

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
  const [finalizeError, setFinalizeError] = useState<string>("");
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);

  const handleDragStart = (e: React.DragEvent, test: TestCardData) => {
    e.dataTransfer.setData("testId", test.id);
    e.dataTransfer.setData("testData", JSON.stringify(test));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const testData = e.dataTransfer.getData("testData");
    if (testData) {
      const test = JSON.parse(testData) as TestCardData;
      handleSelectTest(test);
    }
  };

  const handleSelectTest = (test: TestCardData) => {
    if (!selectedTests.find(t => t.id === test.id)) {
      setSelectedTests([...selectedTests, test]);
    }
  };

  const handleRemoveTest = (testId: string) => {
    setSelectedTests(selectedTests.filter(t => t.id !== testId));
  };

  const handlePrint = () => {
    window.print();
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
    setFinalizeError("");
    try {
      let audioBase64 = "";
      if (audioBlob) {
        audioBase64 = await blobToBase64(audioBlob);
      }
      
      const payload = {
        riskAssessmentId: assessment.id,
        tests: selectedTests.map(t => ({
          id: t.id,
          name: t.name,
          category: t.category,
          description: t.description
        })),
        notes: `Clinical diagnostic plan generated for ${assessment.name}.`,
        audioBase64: audioBase64
      };

      const res = await fetch("/api/actions/doctor/generate-prescription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json();

      if (result.success) {
        const pdfUrl = result.pdfUrl || "";
        if (!pdfUrl) {
          setFinalizeError("PDF generation succeeded but no PDF URL was returned. Please try again.");
          return;
        }
        setSuccessData({ pdfUrl, audioUrl: result.audioUrl || "" });
      } else {
        setFinalizeError(result.error || "Failed to finalize prescription.");
      }
    } catch (error) {
      console.error("Submission error:", error);
      setFinalizeError("An unexpected error occurred while finalizing the prescription.");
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mt-12">
            <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4">
               <div className="bg-blue-50 p-3 sm:p-4 rounded-xl text-blue-600">
                  <Download className="h-6 w-6 sm:h-8 sm:w-8" />
               </div>
               <div className="text-center">
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">PDF Prescription</h3>
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-1">Ready for patient sharing</p>
               </div>
               <a href={successData.pdfUrl} target="_blank" rel="noopener noreferrer" className="w-full">
                 <Button className="w-full bg-slate-900 hover:bg-black text-white py-5 sm:py-6 rounded-xl font-bold text-sm">
                   View & Download PDF
                 </Button>
               </a>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4">
               <div className="bg-orange-50 p-3 sm:p-4 rounded-xl text-orange-600">
                  <Play className="h-6 w-6 sm:h-8 sm:h-8" />
               </div>
               <div className="text-center">
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">Audio Instructions</h3>
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-1">Voice guidance saved</p>
               </div>
               {successData.audioUrl ? (
                 <audio controls className="w-full mt-2 h-10">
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
    <div className="flex flex-col lg:flex-row h-screen bg-slate-100 overflow-hidden relative">
      {/* Left: Test Library Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-80 bg-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:shrink-0
        ${isLibraryOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full relative">
          <DragDropTestBoard onDragStart={handleDragStart} onSelect={handleSelectTest} />
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsLibraryOpen(false)}
            className="absolute top-4 right-4 lg:hidden rounded-full h-8 w-8 bg-slate-100 text-slate-500"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Moblie Backdrops */}
      {(isLibraryOpen || isAssessmentOpen) && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => {
            setIsLibraryOpen(false);
            setIsAssessmentOpen(false);
          }}
        />
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shadow-sm z-10 shrink-0">
          <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
            <Link href="/doctor/dashboard" className="shrink-0">
              <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 sm:h-10 sm:w-10">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div className="h-6 w-[1px] bg-slate-200 shrink-0"></div>
            <div className="overflow-hidden">
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">Builder: {assessment.name}</h2>
              <p className="text-[9px] sm:text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mt-1 truncate">
                Drafting Prescription
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
             <Button 
               variant="outline"
               onClick={() => setIsLibraryOpen(!isLibraryOpen)}
               className="lg:hidden h-9 px-3 rounded-xl font-bold text-xs flex items-center gap-2 border-slate-200"
             >
               <FileCheck className="h-4 w-4" />
               Tests
             </Button>
             <Button 
               variant="outline"
               onClick={() => setIsAssessmentOpen(!isAssessmentOpen)}
               className="xl:hidden h-9 px-3 rounded-xl font-bold text-xs flex items-center gap-2 border-slate-200"
             >
               <Info className="h-4 w-4" />
               Patient
             </Button>
             <div className="hidden lg:block h-6 w-[1px] bg-slate-200 mx-1 xl:hidden"></div>
             <Button 
               variant="outline"
               onClick={handlePrint}
               className="hidden sm:flex h-9 sm:h-11 px-3 sm:px-4 rounded-xl font-bold items-center gap-2 border-slate-200 text-slate-600 hover:text-slate-900"
             >
               <Printer className="h-4 w-4" />
               <span className="hidden md:inline">Print Paper</span>
             </Button>
             <Button 
               onClick={handleSubmit} 
               disabled={isSubmitting || selectedTests.length === 0}
               title={selectedTests.length === 0 ? "Please add at least one test to finalize" : ""}
               className={`${selectedTests.length === 0 ? 'opacity-50 cursor-not-allowed bg-slate-400' : 'bg-slate-900 hover:bg-black shadow-lg shadow-slate-200'} text-white px-3 sm:px-6 h-9 sm:h-11 rounded-xl font-bold flex items-center gap-2 text-xs sm:text-sm transition-all`}
             >
               {isSubmitting ? (
                 <Loader2 className="h-4 w-4 animate-spin text-white/50" />
               ) : (
                 <Save className={`${selectedTests.length === 0 ? 'opacity-50' : ''} h-4 w-4 sm:h-4 sm:w-4`} />
               )}
               <span className="hidden sm:inline">
                 {selectedTests.length === 0 ? "Add Tests to Finalize" : "Finalize Prescription"}
               </span>
               <span className="sm:hidden">
                 {selectedTests.length === 0 ? "Add Tests" : "Finalize"}
               </span>
             </Button>
          </div>
        </header>

        {finalizeError ? (
          <div className="mx-4 sm:mx-8 mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-semibold">
            {finalizeError}
          </div>
        ) : null}

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-12 bg-slate-100 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
           <div className="max-w-[210mm] mx-auto space-y-12">
              <div className="prescription-paper-container relative">
                <DigitalPrescriptionPaper 
                  assessment={assessment}
                  doctor={doctor}
                  selectedTests={selectedTests}
                  onRemoveTest={handleRemoveTest}
                  onDrop={handleDrop}
                />
              </div>

              <div className="max-w-[210mm] mx-auto mt-8 no-print">
                 <AudioRecorder 
                    onRecordingComplete={setAudioBlob}
                    onClear={() => setAudioBlob(null)}
                 />
              </div>

              <div className="h-20"></div> {/* Bottom spacing */}
           </div>
        </div>
      </div>

      {/* Right: Patient Assessment Sidebar */}
      <div className={`
        fixed inset-y-0 right-0 z-50 w-80 bg-white transform transition-transform duration-300 ease-in-out xl:relative xl:translate-x-0 xl:shrink-0
        ${isAssessmentOpen ? 'translate-x-0' : 'translate-x-full xl:translate-x-0'}
      `}>
        <div className="h-full relative">
          <PatientAssessmentSidebar assessment={assessment} />
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsAssessmentOpen(false)}
            className="absolute top-4 right-4 xl:hidden rounded-full h-8 w-8 bg-slate-100 text-slate-500"
          >
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Button>
        </div>
      </div>
      {/* Global CSS for Print and Component behavior */}
      <style jsx global>{`
        @media print {
          /* Force A4 Page Settings */
          @page {
            size: A4;
            margin: 0;
          }
 
          /* General Resets */
          html, body {
            height: 100%;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            -webkit-print-color-adjust: exact !important;
          /* 1. Hide the body during print */
          body {
            visibility: hidden !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* 2. Show only the prescription paper container */
          .prescription-paper-container {
            visibility: visible !important;
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            z-index: 9999 !important;
          }

          /* 3. Ensure all children inside are also visible */
          .prescription-paper-container * {
            visibility: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* 4. Layout Fixes for internal elements */
          .prescription-layout {
            display: flex !important;
            flex-direction: column !important;
            min-height: 297mm !important;
            width: 100% !important;
            border: none !important; /* Hide border in print */
            box-shadow: none !important;
          }

          .prescription-layout .grid { display: grid !important; }
          .prescription-layout .flex { display: flex !important; }
          .columns-3 { column-count: 3 !important; }
        }
 
        /* Responsive fixes for builder library */
        .scrollbar-thin::-webkit-scrollbar {
          width: 5px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
}
