
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, CheckCircle, FileText, Stethoscope, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";



type SubmissionType = "diagnosed" | "prescription_upload" | "consultation";

interface FormState {
  isAlreadyDiagnosed: boolean;
  cancerStage: string;
  prescriptionFiles: any;
  cloudinaryUrls: any;
  consultationRequested: boolean;
  analysisData?: any; // Add analysis data to state
}

export function PatientHistoryForm() {

  const router = useRouter();
  const [activeSection, setActiveSection] = useState<string | null>("diagnosed-section");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormState>({
    isAlreadyDiagnosed: false,
    cancerStage: "",
    prescriptionFiles: null,
    cloudinaryUrls: null,
    consultationRequested: false,
    analysisData: null,
  });

  const toggleSection = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? null : sectionId);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;

    const file = e.target.files[0];
    setUploading(true);
    setError(null);

    const data = new FormData();
    data.append("file", file);

    try {
      const res = await fetch("/api/patient/upload", {
        method: "POST",
        body: data,
      });

      if (!res.ok) throw new Error("Upload failed");

      const result = await res.json();
      
      // If we got a result, trigger analysis
      let analysisResult = null;
      if (result?.secure_url) {
        try {
            const analyzeRes = await fetch("/api/patient/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: result.secure_url }),
            });
            if (analyzeRes.ok) {
                analysisResult = await analyzeRes.json();
            }
        } catch (analyzeErr) {
            console.error("Analysis preview failed:", analyzeErr);
        }
      }

      setFormData((prev) => ({
        ...prev,
        prescriptionFiles: {
            name: file.name,
            size: file.size,
            type: file.type
        },
        cloudinaryUrls: result,
        analysisData: analysisResult,
      }));
    } catch (err) {
      setError("Failed to upload file. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (type: SubmissionType) => {
    setIsSubmitting(true);
    setError(null);

    const payload: any = {
      submissionType: type,
    };

    if (type === "diagnosed") {
      if (!formData.isAlreadyDiagnosed || !formData.cancerStage) {
        setError("Please select diagnosis status and cancer stage.");
        setIsSubmitting(false);
        return;
      }
      payload.isAlreadyDiagnosed = formData.isAlreadyDiagnosed;
      payload.cancerStage = formData.cancerStage;
    } else if (type === "prescription_upload") {
      if (!formData.cloudinaryUrls) {
        setError("Please upload a prescription file first.");
        setIsSubmitting(false);
        return;
      }
      payload.prescriptionFiles = formData.prescriptionFiles;
      payload.cloudinaryUrls = formData.cloudinaryUrls;
      // Pass the already analyzed data if available
      if (formData.analysisData) {
        payload.analysisDetails = formData.analysisData;
      }
    } else if (type === "consultation") {
      payload.consultationRequested = true;
    }

    try {
      const res = await fetch("/api/patient/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Submission failed");
      }

      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Already Diagnosed */}
      <div className="border rounded-xl overflow-hidden bg-white shadow-sm border-gray-100">
        <button
          onClick={() => toggleSection("diagnosed-section")}
          className="w-full flex items-center justify-between p-6 bg-gray-50/50 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <CheckCircle size={20} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Already Diagnosed with Cancer</h3>
              <p className="text-sm text-gray-500">Provide your current diagnosis details</p>
            </div>
          </div>
        </button>

        <AnimatePresence>
          {activeSection === "diagnosed-section" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-6 pt-0 space-y-6">
                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isAlreadyDiagnosed}
                      onChange={(e) =>
                        setFormData({ ...formData, isAlreadyDiagnosed: e.target.checked })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    <span className="ml-3 text-sm font-medium text-gray-900">
                      Yes, I have been diagnosed
                    </span>
                  </label>
                </div>

                {formData.isAlreadyDiagnosed && (
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Current Cancer Stage</label>
                        <select
                            value={formData.cancerStage}
                            onChange={(e) => setFormData({...formData, cancerStage: e.target.value})}
                            className="w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select Stage</option>
                            <option value="Stage I">Stage I</option>
                            <option value="Stage II">Stage II</option>
                            <option value="Stage III">Stage III</option>
                            <option value="Stage IV">Stage IV</option>
                        </select>
                    </div>
                )}

                <button
                  onClick={() => handleSubmit("diagnosed")}
                  disabled={isSubmitting || !formData.isAlreadyDiagnosed}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Submitting..." : "Submit Diagnosis"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Section 2: Prescription Upload */}
      <div className="border rounded-xl overflow-hidden bg-white shadow-sm border-gray-100">
        <button
            onClick={() => toggleSection("prescription-upload")}
            className="w-full flex items-center justify-between p-6 bg-gray-50/50 hover:bg-gray-50 transition-colors"
        >
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                    <FileText size={20} />
                </div>
                <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Upload Prescription</h3>
                    <p className="text-sm text-gray-500">Share your medical documents for review</p>
                </div>
            </div>
        </button>

        <AnimatePresence>
          {activeSection === "prescription-upload" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-6 pt-0 space-y-6">
                
                {/* File Upload Area */}
                {!formData.cloudinaryUrls ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors relative">
                        <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleUpload}
                            disabled={uploading}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                        {uploading ? (
                            <div className="flex flex-col items-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mb-2"></div>
                                <p className="text-sm text-gray-500">Processing & Analyzing...</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
                                <p className="text-sm font-medium text-gray-900">Click or drag file to upload</p>
                                <p className="text-xs text-gray-500">PDF or Images (Max 10MB)</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                         <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="w-6 h-6 text-green-500" />
                                <div>
                                    <p className="font-medium text-gray-900">File Uploaded & Analyzed</p>
                                    <p className="text-xs text-gray-500">{formData.prescriptionFiles?.name}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setFormData(prev => ({ ...prev, prescriptionFiles: null, cloudinaryUrls: null, analysisData: null }))}
                                className="text-xs text-red-600 hover:underline"
                            >
                                Remove
                            </button>
                        </div>

                         {/* Analysis Preview */}
                         {formData.analysisData && (
                            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 space-y-3">
                                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                    <Stethoscope size={16} />
                                    AI Analysis Results
                                </h4>
                                
                                <div className="grid gap-3 text-sm">
                                    {/* Drugs */}
                                    <div className="bg-white p-3 rounded border border-gray-100">
                                        <p className="font-medium text-purple-700 mb-1">Medications Found</p>
                                        {formData.analysisData.drugExtracts?.length > 0 ? (
                                            <ul className="list-disc pl-4 text-gray-600 space-y-1">
                                                {formData.analysisData.drugExtracts.map((drug: string, i: number) => (
                                                    <li key={i}>{drug}</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-gray-400 italic">No medications detected</p>
                                        )}
                                    </div>

                                    {/* Procedures */}
                                    <div className="bg-white p-3 rounded border border-gray-100">
                                        <p className="font-medium text-blue-700 mb-1">Diagnostic Procedures</p>
                                        {formData.analysisData.diagnosticProcedures?.length > 0 ? (
                                             <ul className="list-disc pl-4 text-gray-600 space-y-1">
                                                {formData.analysisData.diagnosticProcedures.map((proc: string, i: number) => (
                                                    <li key={i}>{proc}</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-gray-400 italic">No procedures detected</p>
                                        )}
                                    </div>

                                    {/* Surgical/Radiation */}
                                    <div className="bg-white p-3 rounded border border-gray-100">
                                        <p className="font-medium text-orange-700 mb-1">Surgical / Radiation</p>
                                        {formData.analysisData.surgicalRadiation?.length > 0 ? (
                                             <ul className="list-disc pl-4 text-gray-600 space-y-1">
                                                {formData.analysisData.surgicalRadiation.map((item: string, i: number) => (
                                                    <li key={i}>{item}</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-gray-400 italic">No records detected</p>
                                        )}
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    * These results are AI-generated. A medical professional will review the original documents.
                                </p>
                            </div>
                         )}
                    </div>
                )}

                <button
                    onClick={() => handleSubmit("prescription_upload")}
                    disabled={isSubmitting || !formData.cloudinaryUrls}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? "Submitting..." : "Submit Prescription"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

       {/* Section 3: Consultation */}
       <div className="border rounded-xl overflow-hidden bg-white shadow-sm border-gray-100">
        <button
            onClick={() => toggleSection("consultation-request")}
            className="w-full flex items-center justify-between p-6 bg-gray-50/50 hover:bg-gray-50 transition-colors"
        >
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <Stethoscope size={20} />
                </div>
                <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Consult Without Diagnosis</h3>
                    <p className="text-sm text-gray-500">Request a consultation if you are unsure</p>
                </div>
            </div>
        </button>

        <AnimatePresence>
            {activeSection === "consultation-request" && (
                <motion.div
                     initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                >
                    <div className="p-6 pt-0 space-y-6">
                        <div className="bg-green-50 p-4 rounded-lg text-green-800 text-sm">
                            <p>If you are unsure about your symptoms, you can request a consultation without uploading documents.</p>
                        </div>
                        
                         <button
                            onClick={() => handleSubmit("consultation")}
                            disabled={isSubmitting}
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
                        >
                            {isSubmitting ? "Submitting..." : "Request Consultation"}
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
       </div>
    </div>
  );
}
