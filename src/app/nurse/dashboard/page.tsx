"use client";

import { useEffect, useState } from "react";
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
  ArrowUpCircle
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
import { updateRiskAssessmentStatus } from "@/actions/risk-actions";
import { format } from "date-fns";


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
}

const riskConfig: Record<string, { label: string; color: string; bgColor: string; icon: any }> = {
    URGENT: { label: "Urgent", color: "text-red-700", bgColor: "bg-red-50 border-red-200", icon: AlertTriangle },
    DANGEROUS: { label: "High Risk", color: "text-orange-700", bgColor: "bg-orange-50 border-orange-200", icon: ShieldAlert },
    MEDIUM: { label: "Medium", color: "text-amber-700", bgColor: "bg-amber-50 border-amber-200", icon: Activity },
    LOW: { label: "Low", color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
};

export default function NurseDashboard() {
    const [data, setData] = useState<RiskAssessment[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/nurse/risk-assessments");
            const assessments = await res.json();
            setData(assessments);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpdateStatus = async (id: string, newStatus: number) => {
        setUpdatingId(id);
        const res = await updateRiskAssessmentStatus(id, newStatus);
        if (res.success) {
            setData(data.map(item => item.id === id ? { ...item, status: newStatus } : item));
        } else {
            alert("Failed to update status");
        }
        setUpdatingId(null);
    };

    const activeCases = data.filter(r => r.status === 0);
    const urgentCases = activeCases.filter(r => r.bucket === 'URGENT' || r.bucket === 'DANGEROUS');
    const mediumCases = activeCases.filter(r => r.bucket === 'MEDIUM');
    const lowCases = activeCases.filter(r => r.bucket === 'LOW');
    
    const contactedHistory = data.filter(r => r.status === 1);
    const escalatedCases = data.filter(r => r.status === 2);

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
                            const config = riskConfig[item.bucket] || riskConfig.LOW;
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

    return (
        <div className="min-h-screen bg-[#f8fafc] pb-20">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
                <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200">
                            <Heart size={24} />
                        </div>
                        <h1 className="text-xl font-black text-slate-900 tracking-tight">
                            Nurse <span className="text-blue-600">Dashboard</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="text-slate-500 font-bold" onClick={fetchData}>
                            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        </Button>
                        <div className="h-10 w-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                            <User size={20} />
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-10 max-w-6xl">
                {/* Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <Card className="border-none shadow-sm bg-red-50/50 border-l-4 border-l-red-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-red-600 uppercase tracking-wider">Urgent Action</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-slate-900">{urgentCases.filter(c => c.status === 0).length}</div>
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

                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Risk Assessment Submissions</h2>
                        <p className="text-slate-500 font-medium">Categorized by urgency level for efficient triage.</p>
                    </div>
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search patients..." 
                            className="h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all w-64 font-medium"
                        />
                    </div>
                </div>

                <Tabs defaultValue="urgent" className="space-y-6">
                    <TabsList className="bg-slate-100/80 p-1.5 h-12 rounded-xl gap-2">
                        <TabsTrigger value="urgent" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm px-6">
                            Urgent Cases
                            <Badge className="ml-2 bg-red-100 text-red-700 border-none">{urgentCases.length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="medium" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm px-6">
                            Medium Priority
                            <Badge className="ml-2 bg-amber-100 text-amber-700 border-none">{mediumCases.length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="low" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-sm px-6">
                            Low Priority
                            <Badge className="ml-2 bg-emerald-100 text-emerald-700 border-none">{lowCases.length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="history" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-slate-600 data-[state=active]:shadow-sm px-6">
                            Contacted History
                            <Badge className="ml-2 bg-slate-200 text-slate-700 border-none">{contactedHistory.length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="escalated" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm px-6">
                            Escalated
                            <Badge className="ml-2 bg-orange-100 text-orange-700 border-none">{escalatedCases.length}</Badge>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="urgent">
                        {renderTable(urgentCases)}
                    </TabsContent>
                    <TabsContent value="medium">
                        {renderTable(mediumCases)}
                    </TabsContent>
                    <TabsContent value="low">
                        {renderTable(lowCases)}
                    </TabsContent>
                    <TabsContent value="history">
                        {renderTable(contactedHistory)}
                    </TabsContent>
                    <TabsContent value="escalated">
                        {renderTable(escalatedCases)}
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
}
