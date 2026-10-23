import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { User, FlaskConical, ClipboardList, Mail, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SignOutButton } from "../../doctor/(protected)/dashboard/SignOutButton";
import { verifySessionToken } from "@/lib/session-token";

interface UserProfile {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    mustChangePassword?: boolean;
}

export default async function LabOwnerDashboard() {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("healcancer_session")?.value;

    if (!sessionCookie) {
        redirect("/staff/login");
    }

    const payload = verifySessionToken(sessionCookie);
    if (!payload) {
        redirect("/staff/login");
    }

    // Role enforcement: LAB_OWNER or SUPERADMIN
    if (payload.role !== "LAB_OWNER" && payload.role !== "SUPERADMIN") {
        redirect("/");
    }

    if (payload.mustChangePassword) {
        redirect("/auth/change-password");
    }

    const goApiUrl = process.env.NEXT_PUBLIC_GO_API_URL || process.env.GO_API_URL || "http://127.0.0.1:8080";
    let user: UserProfile = {
        id: payload.sub,
        firstName: payload.name || "Lab",
        lastName: "",
        email: payload.email,
        role: payload.role,
        mustChangePassword: Boolean(payload.mustChangePassword),
    };

    try {
        const res = await fetch(`${goApiUrl}/api/user/me`, {
            headers: {
                Cookie: `healcancer_session=${sessionCookie}`,
                Authorization: `Bearer ${sessionCookie}`,
            },
            cache: "no-store",
        });

        if (res.ok) {
            const data = await res.json();
            user = {
                id: data.id || data.userId || payload.sub,
                firstName: data.firstName || data.name || payload.name || "Lab",
                lastName: data.lastName || "",
                email: data.email || payload.email,
                role: data.role || payload.role,
                mustChangePassword: Boolean(data.mustChangePassword),
            };

            if (user.role !== "LAB_OWNER" && user.role !== "SUPERADMIN") {
                redirect("/");
            }
            if (user.mustChangePassword) {
                redirect("/auth/change-password");
            }
        }
    } catch {
        // Fallback to verified payload
    }

    const fullName = `${user.firstName} ${user.lastName}`.trim() || user.firstName;


    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <header className="bg-white border-b shadow-sm sticky top-0 z-30">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-purple-600 flex items-center gap-2">
                        <FlaskConical className="w-6 h-6" /> Lab Portal
                    </h1>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-slate-100 py-1.5 px-3 rounded-full">
                            <User className="w-4 h-4" />
                            <span className="font-medium">{fullName}</span>
                        </div>
                        <SignOutButton />
                    </div>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-6 py-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Lab Management</h2>
                        <p className="text-muted-foreground">
                            Welcome back, {user.firstName}. Manage lab test results and report uploads here.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="shadow-md border-t-4 border-t-purple-500 md:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-xl">Laboratory Contact</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6 sm:grid-cols-2">
                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-purple-600">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Owner Name</p>
                                        <p className="text-lg font-semibold text-gray-900">{fullName}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="p-2 bg-white rounded-md shadow-sm text-purple-600">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Business Email</p>
                                        <p className="text-lg font-semibold text-gray-900">{user.email}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="border-dashed border-2">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <div className="p-4 bg-purple-50 rounded-full mb-4">
                                <ClipboardList className="w-12 h-12 text-purple-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800">Upload New Lab Report</h3>
                            <p className="text-gray-500 text-center max-w-xs mt-2 mb-6">
                                Upload patient test results to automatically notify the assigned doctor.
                            </p>
                            <button className="px-6 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">
                                Select Files
                            </button>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
