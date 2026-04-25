"use client";

import { RiskAssessment } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User, 
  Calendar, 
  Phone, 
  Mail, 
  AlertCircle, 
  FileText, 
  ExternalLink,
  ClipboardCheck
} from "lucide-react";
import { format } from "date-fns";

interface RiskAssessmentCardProps {
  assessment: any; // Using any because the interface might not be fully generated yet
  onPrescribe: (assessment: any) => void;
  onViewDetails: (assessment: any) => void;
}

export function RiskAssessmentCard({ assessment, onPrescribe, onViewDetails }: RiskAssessmentCardProps) {
  const normalizedBucket = ["URGENT", "DANGEROUS"].includes((assessment.bucket || "").toUpperCase())
    ? "HIGH"
    : assessment.bucket;

  const getRiskColor = (bucket: string) => {
    switch (bucket.toUpperCase()) {
      case "HIGH": return "bg-red-100 text-red-700 border-red-200";
      case "MEDIUM": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "LOW": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow duration-200 border-slate-200 rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-slate-100 p-2.5 rounded-full text-slate-600">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg leading-tight">{assessment.name}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-0.5">
                  <span>{assessment.age} years</span>
                  <span>•</span>
                  <span>{assessment.gender}</span>
                </div>
              </div>
            </div>
            <Badge className={`${getRiskColor(normalizedBucket)} border px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider shadow-none`}>
              {normalizedBucket}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-y-3 gap-x-4 pt-1">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="h-4 w-4 text-slate-400" />
              <span className="truncate font-medium">{assessment.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="h-4 w-4 text-slate-400" />
              <span className="truncate font-medium">{assessment.email || "No email"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 col-span-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span className="font-medium">Submitted: {format(new Date(assessment.createdAt), "MMM d, yyyy h:mm a")}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border-t border-slate-100 p-3 flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="flex-1 rounded-lg text-slate-600 font-bold hover:bg-slate-200"
            onClick={() => onViewDetails(assessment)}
          >
            <ExternalLink className="mr-2 h-4 w-4" /> Details
          </Button>
          <Button 
            size="sm" 
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg"
            onClick={() => onPrescribe(assessment)}
          >
            <ClipboardCheck className="mr-2 h-4 w-4" /> Prescribe
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
