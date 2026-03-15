"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface MedicationInputFieldProps {
  index: number;
  medication: Medication;
  onUpdate: (index: number, field: keyof Medication, value: string) => void;
  onRemove: (index: number) => void;
}

export function MedicationInputField({ index, medication, onUpdate, onRemove }: MedicationInputFieldProps) {
  return (
    <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-4 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <Label>Medication Name</Label>
          <Input 
            value={medication.name} 
            onChange={(e) => onUpdate(index, "name", e.target.value)} 
            placeholder="Paracetamol"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Dosage</Label>
          <Input 
            value={medication.dosage} 
            onChange={(e) => onUpdate(index, "dosage", e.target.value)} 
            placeholder="500mg"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Frequency</Label>
          <Input 
            value={medication.frequency} 
            onChange={(e) => onUpdate(index, "frequency", e.target.value)} 
            placeholder="Twice a day"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Duration</Label>
          <Input 
            value={medication.duration} 
            onChange={(e) => onUpdate(index, "duration", e.target.value)} 
            placeholder="5 days"
            required
          />
        </div>
      </div>
      <Button 
        type="button" 
        variant="ghost" 
        size="icon" 
        className="absolute -top-2 -right-2 bg-white border border-slate-200 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full shadow-sm h-8 w-8"
        onClick={() => onRemove(index)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
