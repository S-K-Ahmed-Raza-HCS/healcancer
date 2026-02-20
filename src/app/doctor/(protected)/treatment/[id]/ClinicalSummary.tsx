'use client';

import { useState, useEffect } from 'react';
import { Loader2, Pill, Activity, Syringe, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ClinicalSummaryProps {
    historyId: string;
}

interface AnalysisData {
    drugExtracts: { name: string; dosage: string; frequency: string; duration: string }[];
    diagnosticProcedures: { testName: string; result: string; date: string }[];
    surgicalRadiation: { procedure: string; date: string; notes: string }[];
    summary?: string;
}

export default function ClinicalSummary({ historyId }: ClinicalSummaryProps) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<AnalysisData | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const res = await fetch('/api/ai/analyze-history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ historyId })
                });

                if (!res.ok) {
                    const errData = await res.json();
                    if (isMounted) setError(errData.error || "Failed to analyze");
                    return;
                }

                const json = await res.json();
                if (isMounted) setData(json.data);
            } catch (err) {
                if (isMounted) setError("Connection failed");
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchData();

        return () => { isMounted = false; };
    }, [historyId]);

    if (loading) {
        return (
            <Card className="border-blue-100 bg-blue-50/30">
                <CardContent className="p-6 flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    <p className="text-sm text-blue-700 font-medium animate-pulse">
                        Analyzing clinical documents with AI...
                    </p>
                    <div className="w-full space-y-2">
                        <Skeleton className="h-4 w-3/4 bg-blue-100" />
                        <Skeleton className="h-4 w-1/2 bg-blue-100" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="border-red-100 bg-red-50/30">
                <CardContent className="p-4 flex items-center gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5" />
                    <p className="text-sm font-medium">Could not generate summary: {error}</p>
                </CardContent>
            </Card>
        );
    }

    if (!data) return null;

    const hasData = data.drugExtracts?.length > 0 || data.diagnosticProcedures?.length > 0 || data.surgicalRadiation?.length > 0;

    if (!hasData) {
         return (
            <Card className="border-dashed">
                <CardContent className="p-6 text-center text-muted-foreground text-sm">
                    AI analysis complete, but no specific entities were found in the document.
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* AI Summary */}
            {data.summary && (
                <Card className="overflow-hidden border-blue-100 bg-blue-50/20">
                    <CardHeader className="bg-blue-50/50 py-3 px-4 border-b border-blue-100">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-blue-800">
                            <Activity className="w-4 h-4" /> AI Clinical Summary
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                        <p className="text-sm text-gray-700 leading-relaxed">
                            {data.summary}
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Medications */}
            {data.drugExtracts?.length > 0 && (
                <Card className="overflow-hidden border-emerald-100">
                    <CardHeader className="bg-emerald-50/50 py-3 px-4 border-b border-emerald-100">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-emerald-800">
                            <Pill className="w-4 h-4" /> Extracted Medications
                        </CardTitle>
                    </CardHeader>
                    <div className="divide-y divide-emerald-50">
                        {data.drugExtracts.map((drug, i) => (
                            <div key={i} className="p-3 text-sm flex justify-between items-start hover:bg-emerald-50/30 transition-colors">
                                <div>
                                    <div className="font-medium text-gray-900">{drug.name}</div>
                                    <div className="text-xs text-muted-foreground">{drug.dosage} • {drug.frequency}</div>
                                </div>
                                <Badge variant="outline" className="text-xs border-emerald-200 text-emerald-700 bg-emerald-50">
                                    {drug.duration || 'N/A'}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {/* Diagnostics */}
            {data.diagnosticProcedures?.length > 0 && (
                <Card className="overflow-hidden border-violet-100">
                    <CardHeader className="bg-violet-50/50 py-3 px-4 border-b border-violet-100">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-violet-800">
                            <Activity className="w-4 h-4" /> Diagnostics & Tests
                        </CardTitle>
                    </CardHeader>
                    <div className="divide-y divide-violet-50">
                        {data.diagnosticProcedures.map((test, i) => (
                            <div key={i} className="p-3 text-sm flex justify-between items-start hover:bg-violet-50/30 transition-colors">
                                <div>
                                    <div className="font-medium text-gray-900">{test.testName}</div>
                                    <div className="text-xs text-muted-foreground">{test.result}</div>
                                </div>
                                {test.date && (
                                    <span className="text-xs text-gray-500 bg-slate-100 px-2 py-1 rounded">
                                        {test.date}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </Card>
            )}

             {/* Surgeries */}
            {data.surgicalRadiation?.length > 0 && (
                <Card className="overflow-hidden border-orange-100">
                    <CardHeader className="bg-orange-50/50 py-3 px-4 border-b border-orange-100">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-orange-800">
                            <Syringe className="w-4 h-4" /> Surgery & Radiation
                        </CardTitle>
                    </CardHeader>
                    <div className="divide-y divide-orange-50">
                        {data.surgicalRadiation.map((proc, i) => (
                            <div key={i} className="p-3 text-sm hover:bg-orange-50/30 transition-colors">
                                <div className="flex justify-between">
                                    <div className="font-medium text-gray-900">{proc.procedure}</div>
                                    {proc.date && <span className="text-xs text-gray-500">{proc.date}</span>}
                                </div>
                                {proc.notes && (
                                    <div className="text-xs text-muted-foreground mt-1 italic">
                                        "{proc.notes}"
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
}
