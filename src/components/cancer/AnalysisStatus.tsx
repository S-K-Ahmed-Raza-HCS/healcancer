
"use client";

import { CheckCircle, Clock, Phone, FileText, User } from "lucide-react";

interface AnalysisStatusProps {
    history: any;
}

export function AnalysisStatus({ history }: AnalysisStatusProps) {
    const getStatusConfig = (status: string) => {
        switch(status) {
            case "contacted":
                return { color: "bg-green-100 text-green-700", icon: <CheckCircle className="w-5 h-5" />, label: "Contacted" };
            case "in_review":
                return { color: "bg-blue-100 text-blue-700", icon: <User className="w-5 h-5" />, label: "In Review" };
            default:
                return { color: "bg-yellow-100 text-yellow-700", icon: <Clock className="w-5 h-5" />, label: "Pending" };
        }
    };

    const statusConfig = getStatusConfig(history.status);

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-6">
                <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-900">Analysis Status</h2>
                        <p className="text-gray-500 text-sm mt-1">Track the progress of your submission</p>
                    </div>
                    <div className={`px-4 py-2 rounded-full flex items-center gap-2 font-medium ${statusConfig.color}`}>
                        {statusConfig.icon}
                        <span>{statusConfig.label}</span>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-gray-500">Submission Type</label>
                        <p className="text-gray-900 font-medium capitalize">{history.submissionType.replace('_', ' ')}</p>
                    </div>
                    
                    <div className="space-y-1">
                         <label className="text-sm font-medium text-gray-500">Submitted On</label>
                         <p className="text-gray-900 font-medium">
                            {new Date(history.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                         </p>
                    </div>

                    {history.cancerStage && (
                         <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-500">Cancer Stage</label>
                            <p className="text-gray-900 font-medium">{history.cancerStage}</p>
                        </div>
                    )}

                    {history.prescriptionFiles && (
                        <div className="col-span-full bg-gray-50 p-4 rounded-lg border border-gray-100">
                             <div className="flex items-center gap-3">
                                <div className="p-2 bg-white rounded-lg border border-gray-200">
                                    <FileText className="w-5 h-5 text-gray-500" />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">{history.prescriptionFiles?.name || "Prescription File"}</p>
                                    <p className="text-xs text-gray-500">Uploaded Document</p>
                                </div>
                             </div>
                        </div>
                    )}
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                    <Phone className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                        <h4 className="font-medium text-blue-900">What happens next?</h4>
                        <p className="text-sm text-blue-700 mt-1">
                            Our medical team is reviewing your details. We will contact you shortly via your registered phone number or email to discuss the next steps.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
