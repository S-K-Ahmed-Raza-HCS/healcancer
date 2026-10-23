"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Heart, 
  Activity, 
  Phone, 
  Mail, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  MoreVertical,
  ChevronRight,
  User,
  ShieldAlert,
  Search,
  RefreshCw,
  Eye,
  ArrowUpCircle,
  X,
  LogOut
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { format } from "date-fns";
import { menQuestions } from "@/lib/risk/menQuestions";
import { womenQuestions } from "@/lib/risk/womenQuestions";
import { mapAnswersToPoints } from "@/lib/risk/scoringMapper";


interface RiskAssessment {
    id: string;
    name: string;
    age: number;
    phone: string;
    gender: string;
    bucket: string;
    score: number | null;
    status: number;
    email: string | null;
    createdAt: string;
    answers?: Record<string, string | boolean | number | null>;
    triggerQuestionIds?: string[];
}

interface QuestionOption {
    label: string;
    value: string;
}

interface QuestionNode {
    id: string;
    text: string;
    options?: QuestionOption[];
    subQuestions?: QuestionNode[];
    set?: string;
}

const riskConfig: Record<string, { label: string; color: string; bgColor: string; icon: any }> = {
    HIGH: { label: "High", color: "text-red-700", bgColor: "bg-red-50 border-red-200", icon: AlertTriangle },
    MEDIUM: { label: "Medium", color: "text-amber-700", bgColor: "bg-amber-50 border-amber-200", icon: Activity },
    LOW: { label: "Low", color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
};

const flattenQuestions = (questions: QuestionNode[]) => {
    const questionMap = new Map<string, { text: string; options: Record<string, string>; set?: string }>();

    const traverse = (items: QuestionNode[]) => {
        items.forEach((item) => {
            questionMap.set(item.id, {
                text: item.text,
                options: Object.fromEntries((item.options || []).map((opt) => [opt.value, opt.label])),
                set: item.set,
            });
            if (item.subQuestions?.length) {
                traverse(item.subQuestions);
            }
        });
    };

    traverse(questions);
    return questionMap;
};

const menQuestionMap = flattenQuestions(menQuestions as QuestionNode[]);
const womenQuestionMap = flattenQuestions(womenQuestions as QuestionNode[]);

const formatAnswerValue = (value: string | boolean | number | null | undefined, optionMap: Record<string, string>) => {
    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }
    if (value !== null && value !== undefined) {
        const strValue = value.toString();
        return optionMap[strValue] ?? (typeof value === "string" ? strValue.replace(/_/g, " ") : strValue);
    }
    return "Not answered";
};

const getQuestionMapByGender = (gender: string) => (gender === "MEN" ? menQuestionMap : womenQuestionMap);
const normalizeBucket = (bucket: string) => (bucket === "URGENT" || bucket === "DANGEROUS" ? "HIGH" : bucket);

const hasAnySymptom = (answers: Record<string, string | boolean | number | null>) => {
    const symptomKeys = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"];
    return symptomKeys.some((key) => answers[key] === true);
};

const getHighTriggerQuestionIdsFallback = (assessment: RiskAssessment) => {
    const answers = assessment.answers || {};
    const highIds = new Set<string>();

    if (assessment.gender === "MEN") {
        ["q1", "q2", "q4", "q5"].forEach((id) => {
            if (answers[id] === true) highIds.add(id);
        });
        if (answers["q13"] === "significant_loss") highIds.add("q13");
        if (answers["q15"] === "visible_repeated") highIds.add("q15");
        if (answers["q16"] === "hard_growing") highIds.add("q16");
        return highIds;
    }

    // WOMEN high-trigger fallback rules mirrored from scoring logic.
    if (answers["q5"] === true) highIds.add("q5");
    if (answers["q2_postmeno"] === true) {
        highIds.add("q2");
        highIds.add("q2_postmeno");
    }
    if (answers["q13"] === "significant_loss") highIds.add("q13");
    if (answers["q15"] === "visible_repeated") highIds.add("q15");
    if (answers["q16"] === "hard_growing") highIds.add("q16");

    const q1Score =
        (answers["q1_lump"] ? 3 : 0) +
        (answers["q1_duration"] ? 2 : 0) +
        (answers["q1_painless"] ? 2 : 0) +
        (answers["q1_skin"] ? 2 : 0) +
        (answers["q1_discharge"] ? 3 : 0);
    if (answers["q1"] === true && q1Score >= 7) {
        highIds.add("q1");
        ["q1_lump", "q1_duration", "q1_painless", "q1_skin", "q1_discharge"].forEach((id) => {
            if (answers[id] === true) highIds.add(id);
        });
    }

    const q3Locations = ["q3_cough", "q3_stool", "q3_urine"].filter((id) => answers[id] === true);
    const q3Score =
        (q3Locations.length > 1 ? 5 : 0) +
        (answers["q3_duration"] ? 2 : 0) +
        (answers["q3_breathing"] ? 2 : 0) +
        (answers["q3_pain_uri"] ? 1 : 0);
    if (answers["q3"] === true && (q3Locations.length > 1 || q3Score >= 5)) {
        highIds.add("q3");
        q3Locations.forEach((id) => highIds.add(id));
        ["q3_duration", "q3_breathing", "q3_pain_uri"].forEach((id) => {
            if (answers[id] === true) highIds.add(id);
        });
    }

    const q6Core = ["q6_bloating", "q6_pain", "q6_fullness"].every((id) => answers[id] === true);
    if (answers["q6"] === true && q6Core) {
        highIds.add("q6");
        ["q6_bloating", "q6_pain", "q6_fullness"].forEach((id) => highIds.add(id));
    }

    if (answers["q7_swallowing"] === true && (answers["q7_duration"] === true || answers["q7_associated"] === true)) {
        highIds.add("q7");
        highIds.add("q7_swallowing");
        if (answers["q7_duration"] === true) highIds.add("q7_duration");
        if (answers["q7_associated"] === true) highIds.add("q7_associated");
    }

    if (answers["q8"] === true && (answers["q8_abc"] === true || answers["q8_warning"] === true || answers["q8_rapid"] === true)) {
        highIds.add("q8");
        ["q8_abc", "q8_warning", "q8_rapid"].forEach((id) => {
            if (answers[id] === true) highIds.add(id);
        });
    }

    if (answers["q11"] === "young_age_hereditary" || answers["q11"] === "inherited_syndrome_brca") {
        highIds.add("q11");
    }
    if (answers["q12_smoking"] === true && answers["q12_alcohol"] === true) {
        highIds.add("q12");
        highIds.add("q12_smoking");
        highIds.add("q12_alcohol");
    }
    if (answers["q9"] === "never" && hasAnySymptom(answers)) {
        highIds.add("q9");
    }

    return highIds;
};

export default function NurseDashboard() {
    const router = useRouter();
    const [data, setData] = useState<RiskAssessment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [selectedAssessment, setSelectedAssessment] = useState<RiskAssessment | null>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/nurse/risk-assessments");
            if (res.status === 401) {
                router.push("/staff/login");
                return;
            }
            if (res.status === 403) {
                setError("Unauthorized: Nurse portal requires NURSE, ADMIN, or SUPERADMIN role.");
                setLoading(false);
                return;
            }
            if (!res.ok) {
                throw new Error(`Failed to load risk assessments (HTTP ${res.status})`);
            }
            const assessments = await res.json();
            setData(Array.isArray(assessments) ? assessments : []);
        } catch (err: any) {
            console.error("Failed to fetch data", err);
            setError(err?.message || "Failed to load risk assessments");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSignOut = async () => {
        try {
            await fetch("/api/auth/signout", { method: "POST" });
        } catch {
            // ignore network error on logout
        }
        router.push("/staff/login");
    };

    const handleUpdateStatus = async (id: string, newStatus: number) => {
        setUpdatingId(id);
        try {
            const res = await fetch("/api/nurse/update-risk-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status: newStatus }),
            });
            const result = await res.json();
            if (res.ok && (result.id || result.status !== undefined || result.success)) {
                setData(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
                if (selectedAssessment && selectedAssessment.id === id) {
                    setSelectedAssessment(prev => prev ? { ...prev, status: newStatus } : null);
                }
            } else {
                alert(result.error || "Failed to update status");
            }
        } catch {
            alert("Failed to update status due to network error");
        } finally {
            setUpdatingId(null);
        }
    };

    const activeCases = data.filter(r => r.status === 0);
    const highCases = activeCases.filter(r => normalizeBucket(r.bucket) === "HIGH");
    const mediumCases = activeCases.filter(r => r.bucket === 'MEDIUM');
    const lowCases = activeCases.filter(r => r.bucket === 'LOW');
    
    const contactedHistory = data.filter(r => r.status === 1);
    const escalatedCases = data.filter(r => r.status === 2);

    const highTriggerIds = selectedAssessment
        ? new Set(
              selectedAssessment.triggerQuestionIds?.length
                  ? selectedAssessment.triggerQuestionIds
                  : Array.from(getHighTriggerQuestionIdsFallback(selectedAssessment))
          )
        : new Set<string>();

    const assessmentPoints = selectedAssessment ? mapAnswersToPoints(selectedAssessment.answers || {}) : {};

    const selectedQuestionAnswerRows = selectedAssessment
        ? Object.entries(selectedAssessment.answers || {}).map(([questionId, answer]) => {
              const questionMap = getQuestionMapByGender(selectedAssessment.gender);
              const meta = questionMap.get(questionId);
              const pointScored = assessmentPoints[questionId] || 0;
              const isMediumFactor = meta?.set === "S2" && pointScored > 0;
              const isHighFactor = meta?.set === "S1" && pointScored > 0;

              return {
                  questionId,
                  question: meta?.text || questionId,
                  answer: formatAnswerValue(answer, meta?.options || {}),
                  isHighTrigger: isHighFactor || highTriggerIds.has(questionId),
                  isMediumFactor,
              };
          })
        : [];

    const renderTable = (assessments: RiskAssessment[]) => (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <Table>
                <TableHeader className="bg-slate-50">
                    <TableRow>
                        <TableHead className="font-bold">Patient Details</TableHead>
                        <TableHead className="font-bold">Risk Level</TableHead>
                        <TableHead className="font-bold">Score</TableHead>
                        <TableHead className="font-bold">Submission Date</TableHead>
                        <TableHead className="font-bold">Status</TableHead>
                        <TableHead className="text-right font-bold">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {assessments.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-32 text-center text-slate-400">
                                No assessments found in this category.
                            </TableCell>
                        </TableRow>
                    ) : (
                        assessments.map((item) => {
                            const normalizedBucket = normalizeBucket(item.bucket);
                            const config = riskConfig[normalizedBucket] || riskConfig.LOW;
                            const Icon = config.icon;
                            return (
                                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-900">{item.name}</span>
                                            <span className="text-xs text-slate-500 font-medium">{item.phone}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${config.bgColor} ${config.color}`}>
                                            <Icon size={14} />
                                            {config.label}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-bold text-slate-700">{item.score || 0}/25</span>
                                    </TableCell>
                                    <TableCell className="text-slate-500">
                                        {format(new Date(item.createdAt), "MMM d, h:mm a")}
                                    </TableCell>
                                    <TableCell>
                                        {item.status === 0 && (
                                            <Badge className="bg-blue-100 text-blue-700 border-none rounded-full px-2.5 py-0.5">
                                                Not Contacted
                                            </Badge>
                                        )}
                                        {item.status === 1 && (
                                            <Badge variant="secondary" className="bg-slate-100 text-slate-600 rounded-full px-2.5 py-0.5">
                                                Contacted
                                            </Badge>
                                        )}
                                        {item.status === 2 && (
                                            <Badge className="bg-orange-100 text-orange-700 border-none rounded-full px-2.5 py-0.5">
                                                Escalated
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <a href={`tel:${item.phone}`} title="Call Patient">
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-blue-600">
                                                    <Phone size={16} />
                                                </Button>
                                            </a>
                                            {item.email && (
                                                <a href={`mailto:${item.email}`} title="Email Patient">
                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-blue-600">
                                                        <Mail size={16} />
                                                    </Button>
                                                </a>
                                            )}
                                            {item.status === 0 && (
                                                <Button 
                                                    size="sm" 
                                                    variant="outline" 
                                                    className="h-8 font-bold border-blue-200 text-blue-700 hover:bg-blue-50"
                                                    onClick={() => handleUpdateStatus(item.id, 1)}
                                                    disabled={updatingId === item.id}
                                                >
                                                    {updatingId === item.id ? <RefreshCw size={14} className="animate-spin mr-1.5" /> : <CheckCircle2 size={14} className="mr-1.5" />}
                                                    Mark Contacted
                                                </Button>
                                            )}
                                            {item.status === 1 && (
                                                <Button 
                                                    size="sm" 
                                                    variant="outline" 
                                                    className="h-8 font-bold border-orange-200 text-orange-700 hover:bg-orange-50"
                                                    onClick={() => handleUpdateStatus(item.id, 2)}
                                                    disabled={updatingId === item.id}
                                                >
                                                    <ArrowUpCircle size={14} className="mr-1.5" />
                                                    Escalate
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-8 font-bold border-slate-200 text-slate-700 hover:bg-slate-50"
                                                onClick={() => setSelectedAssessment(item)}
                                            >
                                                <Eye size={14} className="mr-1.5" />
                                                Info
                                            </Button>
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-300">
                                                <ChevronRight size={18} />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>
        </div>
    );

    const renderMobileCards = (assessments: RiskAssessment[]) => (
        <div className="flex flex-col gap-4">
            {assessments.length === 0 ? (
                <div className="p-8 bg-white rounded-xl border border-slate-200 text-center text-slate-400 font-medium">
                    No assessments found in this category.
                </div>
            ) : (
                assessments.map((item) => {
                    const normalizedBucket = normalizeBucket(item.bucket);
                    const config = riskConfig[normalizedBucket] || riskConfig.LOW;
                    const Icon = config.icon;
                    return (
                        <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-black text-slate-900">{item.name}</h4>
                                    <p className="text-xs font-bold text-slate-500 mt-0.5">{format(new Date(item.createdAt), "MMM d, h:mm a")}</p>
                                </div>
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${config.bgColor} ${config.color}`}>
                                    <Icon size={12} />
                                    {config.label}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Risk Score</p>
                                    <p className="font-bold text-slate-700">{item.score || 0}/25</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Status</p>
                                    {item.status === 0 && <span className="text-xs font-bold text-blue-600">Pending</span>}
                                    {item.status === 1 && <span className="text-xs font-bold text-slate-500">Contacted</span>}
                                    {item.status === 2 && <span className="text-xs font-bold text-orange-600">Escalated</span>}
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <a href={`tel:${item.phone}`} className="flex-1">
                                    <Button variant="outline" className="w-full h-11 font-bold border-slate-200 text-slate-700">
                                        <Phone size={16} className="mr-2" />
                                        Call
                                    </Button>
                                </a>
                                {item.status === 0 && (
                                    <Button 
                                        className="flex-[1.5] h-11 font-bold bg-blue-600 hover:bg-blue-700"
                                        onClick={() => handleUpdateStatus(item.id, 1)}
                                        disabled={updatingId === item.id}
                                    >
                                        {updatingId === item.id ? <RefreshCw size={16} className="animate-spin mr-2" /> : <CheckCircle2 size={16} className="mr-2" />}
                                        Mark Done
                                    </Button>
                                )}
                                {item.status === 1 && (
                                    <Button 
                                        className="flex-[1.5] h-11 font-bold bg-orange-600 hover:bg-orange-700"
                                        onClick={() => handleUpdateStatus(item.id, 2)}
                                        disabled={updatingId === item.id}
                                    >
                                        <ArrowUpCircle size={16} className="mr-2" />
                                        Escalate
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    className="h-11 font-bold border-slate-200 text-slate-700"
                                    onClick={() => setSelectedAssessment(item)}
                                >
                                    <Eye size={16} className="mr-2" />
                                    Info
                                </Button>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );

    const renderAssessments = (assessments: RiskAssessment[]) => (
        <>
            <div className="hidden lg:block">
                {renderTable(assessments)}
            </div>
            <div className="lg:hidden">
                {renderMobileCards(assessments)}
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-[#f8fafc] pb-20">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
                <div className="container mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-white shadow-lg shadow-blue-200">
                            <Heart size={20} className="sm:w-6 sm:h-6" />
                        </div>
                        <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                            Nurse <span className="text-blue-600">Dashboard</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <Button variant="ghost" size="sm" className="text-slate-500 font-bold h-9 w-9 sm:h-10 sm:w-10 p-0 sm:p-2" onClick={fetchData} title="Refresh">
                            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        </Button>
                        <Button variant="outline" size="sm" className="text-slate-600 gap-1.5 h-9" onClick={handleSignOut} title="Sign Out">
                            <LogOut size={16} />
                            <span className="hidden sm:inline">Sign Out</span>
                        </Button>
                        <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                            <User size={18} className="sm:w-5 sm:h-5" />
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-10 max-w-6xl">
                {error && (
                    <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}
                {/* Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <Card className="border-none shadow-sm bg-red-50/50 border-l-4 border-l-red-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-red-600 uppercase tracking-wider">Urgent Action</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-slate-900">{highCases.filter(c => c.status === 0).length}</div>
                            <p className="text-xs font-semibold text-slate-500 mt-1">Pending high-priority cases</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none shadow-sm bg-blue-50/50 border-l-4 border-l-blue-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-blue-600 uppercase tracking-wider">Total Active</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-slate-900">{data.filter(c => c.status === 0).length}</div>
                            <p className="text-xs font-semibold text-slate-500 mt-1">Assessments awaiting review</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none shadow-sm bg-emerald-50/50 border-l-4 border-l-emerald-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-emerald-600 uppercase tracking-wider">Completed Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-slate-900">{data.filter(c => c.status !== 0).length}</div>
                            <p className="text-xs font-semibold text-slate-500 mt-1">Patients contacted or escalated</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900">Risk Assessment Submissions</h2>
                        <p className="text-sm text-slate-500 font-medium">Categorized by urgency level for efficient triage.</p>
                    </div>
                    <div className="relative group w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search patients..." 
                            className="h-11 w-full pl-10 pr-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                        />
                    </div>
                </div>

                <Tabs defaultValue="high" className="space-y-6">
                    <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
                        <TabsList className="bg-slate-100/80 p-1.5 h-12 rounded-xl gap-2 flex w-max">
                            <TabsTrigger value="high" className="rounded-lg font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm px-6">
                                High Priority
                                <Badge className="ml-2 bg-red-100 text-red-700 border-none">{highCases.length}</Badge>
                            </TabsTrigger>
                            <TabsTrigger value="medium" className="rounded-lg font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm px-6">
                                Medium Priority
                                <Badge className="ml-2 bg-amber-100 text-amber-700 border-none">{mediumCases.length}</Badge>
                            </TabsTrigger>
                            <TabsTrigger value="low" className="rounded-lg font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-sm px-6">
                                Low Priority
                                <Badge className="ml-2 bg-emerald-100 text-emerald-700 border-none">{lowCases.length}</Badge>
                            </TabsTrigger>
                            <TabsTrigger value="history" className="rounded-lg font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-slate-600 data-[state=active]:shadow-sm px-6">
                                History
                                <Badge className="ml-2 bg-slate-200 text-slate-700 border-none">{contactedHistory.length}</Badge>
                            </TabsTrigger>
                            <TabsTrigger value="escalated" className="rounded-lg font-bold whitespace-nowrap data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm px-6">
                                Escalated
                                <Badge className="ml-2 bg-orange-100 text-orange-700 border-none">{escalatedCases.length}</Badge>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="high">
                        {renderAssessments(highCases)}
                    </TabsContent>
                    <TabsContent value="medium">
                        {renderAssessments(mediumCases)}
                    </TabsContent>
                    <TabsContent value="low">
                        {renderAssessments(lowCases)}
                    </TabsContent>
                    <TabsContent value="history">
                        {renderAssessments(contactedHistory)}
                    </TabsContent>
                    <TabsContent value="escalated">
                        {renderAssessments(escalatedCases)}
                    </TabsContent>
                </Tabs>
            </main>

            {selectedAssessment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6">
                    <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl border border-slate-200 max-h-[90vh] overflow-hidden">
                        <div className="flex items-start justify-between p-5 border-b border-slate-200">
                            <div>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900">Patient Question Responses</h3>
                                <p className="text-sm text-slate-500 font-medium mt-1">
                                    {selectedAssessment.name} · {selectedAssessment.phone} · {format(new Date(selectedAssessment.createdAt), "MMM d, h:mm a")}
                                </p>
                            </div>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 text-slate-500"
                                onClick={() => setSelectedAssessment(null)}
                            >
                                <X size={18} />
                            </Button>
                        </div>

                        <div className="p-5 overflow-y-auto max-h-[70vh] space-y-3">
                            {normalizeBucket(selectedAssessment.bucket) === "HIGH" && highTriggerIds.size > 0 && (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs sm:text-sm text-red-700 font-semibold">
                                    Highlighted rows below are likely responsible for this patient being flagged as high risk.
                                </div>
                            )}
                            {normalizeBucket(selectedAssessment.bucket) === "HIGH" && highTriggerIds.size === 0 && (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs sm:text-sm text-amber-800 font-semibold">
                                    This patient is HIGH due to cumulative score, not a single trigger question.
                                </div>
                            )}
                            {selectedQuestionAnswerRows.length === 0 ? (
                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500 font-medium">
                                    No question responses available for this patient.
                                </div>
                            ) : (
                                selectedQuestionAnswerRows.map((row) => (
                                    <div
                                        key={row.questionId}
                                        className={`rounded-xl border p-4 ${row.isHighTrigger ? "border-red-200 bg-red-50/70" : row.isMediumFactor ? "border-amber-200 bg-amber-50/70" : "border-slate-200 bg-slate-50/50"}`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <p className={`text-sm font-bold ${row.isHighTrigger ? "text-red-800" : row.isMediumFactor ? "text-amber-800" : "text-slate-900"}`}>{row.question}</p>
                                            <div className="flex flex-col gap-1 items-end">
                                                {row.isHighTrigger && (
                                                    <Badge className="bg-red-100 text-red-700 border-none whitespace-nowrap">High Trigger</Badge>
                                                )}
                                                {row.isMediumFactor && !row.isHighTrigger && (
                                                    <Badge className="bg-amber-100 text-amber-700 border-none whitespace-nowrap">Medium Factor</Badge>
                                                )}
                                            </div>
                                        </div>
                                        <p className={`text-sm mt-1 ${row.isHighTrigger ? "text-red-700" : row.isMediumFactor ? "text-amber-700" : "text-slate-600"}`}>{row.answer}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
