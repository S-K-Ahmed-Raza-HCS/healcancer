"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Microscope, Activity, ScanLine, Tag } from "lucide-react";

export interface TestCardData {
  id: string;
  name: string;
  category: "Imaging" | "Blood Tests" | "Biopsy" | "Genetic Tests";
  description: string;
  recommendedFor: string;
  duration: string;
}

interface CancerTestCardProps {
  test: TestCardData;
  onDragStart: (e: React.DragEvent, test: TestCardData) => void;
  onSelect?: (test: TestCardData) => void;
}

export function CancerTestCard({ test, onDragStart, onSelect }: CancerTestCardProps) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Imaging": return <ScanLine className="h-4 w-4" />;
      case "Blood Tests": return <FlaskConical className="h-4 w-4" />;
      case "Biopsy": return <Microscope className="h-4 w-4" />;
      case "Genetic Tests": return <Activity className="h-4 w-4" />;
      default: return <Tag className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
     switch (category) {
      case "Imaging": return "bg-blue-100 text-blue-700";
      case "Blood Tests": return "bg-purple-100 text-purple-700";
      case "Biopsy": return "bg-rose-100 text-rose-700";
      case "Genetic Tests": return "bg-indigo-100 text-indigo-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, test)}
      onClick={() => onSelect?.(test)}
      className="cursor-pointer lg:cursor-move group"
    >
      <Card className="p-4 border-slate-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 bg-white rounded-xl relative overflow-hidden active:scale-95 active:rotate-1 sm:active:rotate-0">
        <div className={`absolute top-0 right-0 p-1.5 rounded-bl-xl ${getCategoryColor(test.category)}`}>
           {getCategoryIcon(test.category)}
        </div>
        
        <div className="pr-8">
          <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{test.name}</h4>
          <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {test.description}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
           <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-tight py-0 px-1.5 rounded-md">
             {test.duration}
           </Badge>
           <span className="text-[10px] text-slate-400 italic">For {test.recommendedFor}</span>
        </div>
      </Card>
    </div>
  );
}
