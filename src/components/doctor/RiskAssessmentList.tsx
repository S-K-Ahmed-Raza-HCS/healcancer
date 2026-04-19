"use client";

import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RiskAssessmentCard } from "./RiskAssessmentCard";
import { Badge } from "@/components/ui/badge";
import { 
  ClipboardList, 
  AlertTriangle, 
  CheckCircle2, 
  UserPlus
} from "lucide-react";

interface RiskAssessmentListProps {
  assessments: any[];
}

export function RiskAssessmentList({ assessments }: RiskAssessmentListProps) {
  const router = useRouter();

  const contacted = assessments.filter(a => a.status === 1);
  const escalated = assessments.filter(a => a.status === 2);

  const handlePrescribe = (assessment: any) => {
    router.push(`/doctor/prescription/${assessment.id}`);
  };

  const renderEmptyState = (message: string) => (
    <div className="flex flex-col items-center justify-center p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-center">
      <div className="bg-white p-4 rounded-2xl shadow-sm text-slate-300 mb-4">
        <ClipboardList className="h-10 w-10" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1">No Patients Found</h3>
      <p className="text-slate-500 max-w-xs mx-auto text-sm">{message}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg shadow-blue-100">
            <UserPlus className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Patient Queue</h2>
            <p className="text-slate-500 text-sm font-medium">Manage pending risk assessments and prescriptions</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="escalated" className="w-full">
        <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          <TabsList className="bg-slate-100 p-1.5 rounded-2xl mb-6 h-auto flex w-max sm:w-auto sm:inline-flex">
            <TabsTrigger 
              value="escalated" 
              className="rounded-xl px-6 py-2.5 font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <AlertTriangle className="h-4 w-4" />
              Escalated Cases
              <Badge className="ml-1 bg-orange-100 text-orange-700 border-none px-2">{escalated.length}</Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="contacted" 
              className="rounded-xl px-6 py-2.5 font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              Contacted History
              <Badge className="ml-1 bg-blue-100 text-blue-700 border-none px-2">{contacted.length}</Badge>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="escalated">
          {escalated.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {escalated.map((assessment) => (
                <RiskAssessmentCard 
                  key={assessment.id} 
                  assessment={assessment} 
                  onPrescribe={handlePrescribe}
                  onViewDetails={() => {}} // Placeholder
                />
              ))}
            </div>
          ) : (
            renderEmptyState("Nurses have not yet escalated any critical cases to your attention.")
          )}
        </TabsContent>

        <TabsContent value="contacted">
          {contacted.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contacted.map((assessment) => (
                <RiskAssessmentCard 
                  key={assessment.id} 
                  assessment={assessment} 
                  onPrescribe={handlePrescribe}
                  onViewDetails={() => {}} // Placeholder
                />
              ))}
            </div>
          ) : (
            renderEmptyState("You have no recently contacted cases in your history.")
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
