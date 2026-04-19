"use client";

import { useState } from "react";
import { CancerTestCard, TestCardData } from "./CancerTestCard";
import { Input } from "@/components/ui/input";
import { Search, Filter, LayoutGrid, List } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TEST_LIBRARY: TestCardData[] = [
  { id: "1", name: "Chest CT Scan", category: "Imaging", description: "Detailed 3D imaging of the lungs and chest cavity.", recommendedFor: "Lung/Mediastinal", duration: "30m" },
  { id: "2", name: "Abdominal Ultrasound", category: "Imaging", description: "Non-invasive imaging for liver and kidney screening.", recommendedFor: "Liver/Renal", duration: "20m" },
  { id: "3", name: "Full Blood Count", category: "Blood Tests", description: "Evaluates RBC, WBC, and platelets.", recommendedFor: "General/Leukemia", duration: "10m" },
  { id: "4", name: "Tumor Marker Panel", category: "Blood Tests", description: "Checks for PSA, CEA, and CA-125 levels.", recommendedFor: "Multiple Markers", duration: "15m" },
  { id: "5", name: "Tru-Cut Biopsy", category: "Biopsy", description: "Core needle sample for histological analysis.", recommendedFor: "Breast/Solid Tumors", duration: "1h" },
  { id: "6", name: "Fine Needle Aspiration", category: "Biopsy", description: "Minimal invasive sampling for cytology.", recommendedFor: "Thyroid/Nodes", duration: "30m" },
  { id: "7", name: "BRCA Mutation Test", category: "Genetic Tests", description: "Screening for hereditary risk factors.", recommendedFor: "Breast/Ovarian", duration: "2w" },
  { id: "8", name: "PD-L1 Expression", category: "Genetic Tests", description: "Biomarker for immunotherapy responsiveness.", recommendedFor: "Immunotherapy Choice", duration: "1w" },
];

interface DragDropTestBoardProps {
  onDragStart: (e: React.DragEvent, test: TestCardData) => void;
  onSelect?: (test: TestCardData) => void;
}

export function DragDropTestBoard({ onDragStart, onSelect }: DragDropTestBoardProps) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filteredTests = TEST_LIBRARY.filter(test => {
    const matchesSearch = test.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === "all" || test.category.toLowerCase().replace(" ", "") === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 shadow-sm animate-in slide-in-from-left">
      <div className="p-6 border-b border-slate-100 space-y-4">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-slate-900">Cancer Test Library</h3>
          <p className="text-xs text-slate-500 font-medium tracking-tight">Drag tests into the prescription template.</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search tests..." 
            className="pl-9 h-10 border-slate-200 rounded-xl bg-slate-50 focus-visible:ring-blue-500" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        <Tabs defaultValue="all" className="flex-1 flex flex-col min-h-0" onValueChange={setActiveTab}>
           <div className="px-6 py-2 bg-slate-50/50 border-b border-slate-100">
             <TabsList className="bg-white border border-slate-200 p-1 rounded-xl h-auto flex flex-wrap gap-1">
                <TabsTrigger value="all" className="rounded-lg text-[10px] px-2 py-1 font-bold">All</TabsTrigger>
                <TabsTrigger value="imaging" className="rounded-lg text-[10px] px-2 py-1 font-bold">Imaging</TabsTrigger>
                <TabsTrigger value="bloodtests" className="rounded-lg text-[10px] px-2 py-1 font-bold">Blood</TabsTrigger>
                <TabsTrigger value="biopsy" className="rounded-lg text-[10px] px-2 py-1 font-bold">Biopsy</TabsTrigger>
                <TabsTrigger value="genetictests" className="rounded-lg text-[10px] px-2 py-1 font-bold">Genetic</TabsTrigger>
             </TabsList>
           </div>

           <TabsContent 
             value={activeTab} 
             className="flex-1 overflow-y-auto p-6 mt-0 custom-scrollbar"
             style={{
               scrollbarWidth: 'thin',
               scrollbarColor: '#cbd5e1 transparent'
             }}
           >
             <style jsx>{`
               .custom-scrollbar::-webkit-scrollbar {
                 width: 6px;
               }
               .custom-scrollbar::-webkit-scrollbar-track {
                 background: transparent;
               }
               .custom-scrollbar::-webkit-scrollbar-thumb {
                 background-color: #cbd5e1;
                 border-radius: 20px;
                 border: 2px solid transparent;
               }
               .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                 background-color: #94a3b8;
               }
             `}</style>
             <div className="grid grid-cols-1 gap-4">
                {filteredTests.length > 0 ? (
                  filteredTests.map((test) => (
                    <CancerTestCard key={test.id} test={test} onDragStart={onDragStart} onSelect={onSelect} />
                  ))
                ) : (
                  <div className="text-center py-10 opacity-30 grayscale">
                    <LayoutGrid className="h-12 w-12 mx-auto mb-2" />
                    <p className="text-sm font-bold">No tests found</p>
                  </div>
                )}
             </div>
           </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
