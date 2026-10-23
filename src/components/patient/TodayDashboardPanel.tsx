import React from 'react';
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { TodayCard } from "./TodayCard";
import { Calendar, Pill, Activity, Bell, LucideIcon, IndianRupee, AlertTriangle, Clock } from 'lucide-react';
import { verifySessionToken } from "@/lib/session-token";

export async function TodayDashboardPanel() {
  const session = await auth();
  const cookieStore = await cookies();
  const goSession = cookieStore.get("healcancer_session")?.value;

  let role = session?.user?.role;
  if (!role && goSession) {
    const verified = verifySessionToken(goSession);
    if (verified) role = verified.role;
  }
  if (!role || role !== "PATIENT") return null;

  const goApiUrl = process.env.NEXT_PUBLIC_GO_API_URL || "http://127.0.0.1:8080";
  let dashboardData: any = null;
  try {
    const res = await fetch(`${goApiUrl}/api/patient/dashboard`, {
      headers: { Cookie: cookieStore.toString() },
      cache: "no-store",
    });
    if (res.ok) {
      dashboardData = await res.json();
    }
  } catch {
    // fallback
  }

  if (!dashboardData) return null;

  
  // Mocking/Deriving logical data points for the "Today" panel
  const todayData = {
    appointment: dashboardData.nextAppointment 
      ? { value: new Date(dashboardData.nextAppointment).toLocaleDateString(), priority: 'high' as const }
      : { value: "No upcoming appointments", priority: 'normal' as const },
    
    refill: { 
      value: "Next Refill in 3 Days", 
      description: "Chemotherapy medications", 
      priority: 'high' as const 
    },
    
    test: { 
      value: "CBC Blood Test Due", 
      description: "Pending since yesterday", 
      priority: 'high' as const 
    },
    
    reminders: [
      "Take Paracetamol at 9:00 PM",
      "Visit lab for blood work today",
    ],
    
    cost: { 
      value: "₹6,200", 
      description: "Estimated cost for upcoming MRI & Tests", 
      priority: 'medium' as const 
    },
    
    urgent: {
      value: "Missed Medication Alert",
      description: "You missed your morning dosage of medicine.",
      priority: 'critical' as const
    }
  };

  return (
    <section className="mb-12 animate-in fade-in slide-in-from-top-4 duration-1000">
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="h-2 w-8 bg-teal-500 rounded-full"></div>
            Today&apos;s Intelligence
          </h2>
          <p className="text-sm font-medium text-gray-400 mt-1 ml-11">Personalized actions for your health journey today.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-teal-600 bg-teal-50 px-4 py-2 rounded-full border border-teal-100/50">
          <Clock size={12} />
          Refreshed Locally
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TodayCard
          title="Next Appointment"
          value={todayData.appointment.value}
          iconName="calendar"
          priority={todayData.appointment.priority}
          actionText="Reschedule"
        />
        
        <TodayCard
          title="Next Medicine Refill"
          value={todayData.refill.value}
          description={todayData.refill.description}
          iconName="pill"
          priority={todayData.refill.priority}
          actionText="Reorder Now"
        />

        <TodayCard
          title="Next Test Due"
          value={todayData.test.value}
          description={todayData.test.description}
          iconName="activity"
          priority={todayData.test.priority}
          actionText="Book Lab"
        />

        <TodayCard
          title="Today's Reminders"
          value={`${todayData.reminders.length} Active Reminders`}
          description={todayData.reminders.join(' • ')}
          iconName="bell"
          priority="high"
          actionText="View All"
        />

        <TodayCard
          title="Upcoming Cost"
          value={todayData.cost.value}
          description={todayData.cost.description}
          iconName="rupee"
          priority={todayData.cost.priority}
          actionText="Breakdown"
        />

        <TodayCard
          title="Urgent Alerts"
          value={todayData.urgent.value}
          description={todayData.urgent.description}
          iconName="alert"
          priority={todayData.urgent.priority}
          actionText="Take Action"
        />
      </div>
    </section>
  );
}
