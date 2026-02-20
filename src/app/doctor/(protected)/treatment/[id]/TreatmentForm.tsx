'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save, Loader2, CheckCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TreatmentFormProps {
    historyId: string;
    patientId: string;
}

interface Medication {
    name: string;
    quantity: string;
    unit: string;
    estimatedAmount: string;
    recommendedDrug: string;
}

export default function TreatmentForm({ historyId, patientId }: TreatmentFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [diagnosis, setDiagnosis] = useState('');
    const [notes, setNotes] = useState('');
    const [followUpDate, setFollowUpDate] = useState(''); // Keep as string for input[type=date]
    
    // Medications State
    const [medications, setMedications] = useState<Medication[]>([
        { name: '', quantity: '', unit: 'Tablets', estimatedAmount: '', recommendedDrug: '' }
    ]);

    const addMedication = () => {
        setMedications([...medications, { name: '', quantity: '', unit: 'Tablets', estimatedAmount: '', recommendedDrug: '' }]);
    };

    const removeMedication = (index: number) => {
        const newMeds = [...medications];
        newMeds.splice(index, 1);
        setMedications(newMeds);
    };

    const updateMedication = (index: number, field: keyof Medication, value: string) => {
        const newMeds = [...medications];
        newMeds[index][field] = value;
        setMedications(newMeds);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        // Basic Validation
        if (!diagnosis.trim()) {
            setError("Primary diagnosis is required.");
            setLoading(false);
            return;
        }

        const validMedications = medications.filter(m => m.name.trim() !== '');

        try {
            const res = await fetch('/api/doctor/treatment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    historyId,
                    patientId,
                    diagnosis,
                    medications: validMedications,
                    notes,
                    followUpDate: followUpDate || null
                })
            });

            if (res.ok) {
                setSuccess(true);
                // Redirect after brief delay
                setTimeout(() => router.push('/doctor/dashboard'), 2000);
            } else {
                const data = await res.json();
                setError(data.error || "Failed to save treatment plan.");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-green-50 rounded-lg border border-green-100 text-center animate-in fade-in zoom-in duration-300">
                <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                <h2 className="text-2xl font-bold text-green-800 mb-2">Treatment Plan Saved!</h2>
                <p className="text-green-700">Redirecting you back to the dashboard...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Diagnosis Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">1. Clinical Diagnosis</h3>
                <div className="grid gap-2">
                    <Label htmlFor="diagnosis">Primary Diagnosis <span className="text-red-500">*</span></Label>
                    <Textarea 
                        id="diagnosis" 
                        placeholder="Enter detailed diagnosis here..." 
                        className="min-h-[100px]"
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        required
                    />
                </div>
            </div>

            {/* Medications Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-lg font-semibold text-gray-900">2. Preschool Medications</h3>
                    <Button type="button" variant="outline" size="sm" onClick={addMedication} className="gap-1">
                        <Plus className="w-4 h-4" /> Add Drug
                    </Button>
                </div>
                
                <div className="space-y-3">
                    {medications.map((med, index) => (
                        <Card key={index} className="bg-slate-50 border-slate-200">
                            <CardContent className="p-4 flex gap-3 items-end">
                                <div className="space-y-1 flex-1">
                                    <Label className="text-xs">Drug Name</Label>
                                    <Input 
                                        placeholder="e.g. Amoxicillin" 
                                        value={med.name}
                                        onChange={(e) => updateMedication(index, 'name', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1 w-24">
                                    <Label className="text-xs">Quantity</Label>
                                    <Input 
                                        type="number"
                                        placeholder="10" 
                                        value={med.quantity}
                                        onChange={(e) => updateMedication(index, 'quantity', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1 w-32">
                                    <Label className="text-xs">Unit</Label>
                                    <select 
                                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                        value={med.unit}
                                        onChange={(e) => updateMedication(index, 'unit', e.target.value)}
                                    >
                                        <option value="Tablets">Tablets</option>
                                        <option value="Capsules">Capsules</option>
                                        <option value="Syrup">Syrup (ml)</option>
                                        <option value="Injection">Injection</option>
                                        <option value="Drops">Drops</option>
                                        <option value="Sachets">Sachets</option>
                                        <option value="Inhaler">Inhaler</option>
                                        <option value="Cream">Cream/Gel</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="space-y-1 w-32">
                                    <Label className="text-xs">Est. Amount</Label>
                                    <Input 
                                        placeholder="0.00" 
                                        value={med.estimatedAmount}
                                        onChange={(e) => updateMedication(index, 'estimatedAmount', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1 flex-1">
                                    <Label className="text-xs">Recommended Drug</Label>
                                    <Input 
                                        placeholder="" 
                                        value={med.recommendedDrug}
                                        disabled
                                        className="bg-gray-100 text-gray-400 cursor-not-allowed"
                                        readOnly
                                    />
                                </div>
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon" 
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => removeMedication(index)}
                                    disabled={medications.length === 1 && med.name === ''}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                    {medications.length === 0 && (
                        <div className="text-center py-4 text-sm text-muted-foreground border border-dashed rounded-lg">
                            No medications added. Click "Add Drug" to prescribe.
                        </div>
                    )}
                </div>
            </div>

            {/* Additional Instructions */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">3. Instructions & Follow-up</h3>
                
                <div className="grid gap-6 md:grid-cols-2">
                     <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="notes">Patient Instructions / Notes</Label>
                        <Textarea 
                            id="notes" 
                            placeholder="Dietary restrictions, lifestyle advice, critical warnings..." 
                            className="min-h-[100px]"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="followUp">Follow-up Date (Optional)</Label>
                        <Input 
                            id="followUp" 
                            type="date" 
                            value={followUpDate}
                            onChange={(e) => setFollowUpDate(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="pt-6 border-t flex justify-end gap-4 sticky bottom-0 bg-white/80 backdrop-blur pb-4">
                <Button type="button" variant="outline" onClick={() => router.back()}>
                    Cancel
                </Button>
                <Button type="submit" className="min-w-[150px]" disabled={loading}>
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" /> Save Treatment Plan
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
