
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { PatientHistoryForm } from "@/components/cancer/PatientHistoryForm";
import { AnalysisStatus } from "@/components/cancer/AnalysisStatus";

export default async function CancerAnalysisPage() {
    const session = await auth();
    
    // Redirect to patient login if not authenticated
    // Note: session.user.role might be needed to distinguish between admin and patient if they share login
    // But typically patient login is distinct. The prompt says "authenticated-patient-only".
    if (!session?.user) {
        redirect("/auth/cancer-access");
    }

    const history = await prisma.patientHistory.findUnique({
        where: {
            patientId: session.user.id
        }
    });

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
             <div className="max-w-4xl mx-auto space-y-8">
                 <div className="text-center space-y-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                        Cancer Analysis Service
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        {history 
                            ? "Review the status of your submitted analysis request." 
                            : "Please provide your medical history and current status for our AI-powered preliminary analysis."}
                    </p>
                 </div>

                 <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-sm border border-white/20">
                     {history ? (
                         <AnalysisStatus history={history} />
                     ) : (
                         <PatientHistoryForm />
                     )}
                 </div>
             </div>
        </div>
    );
}
