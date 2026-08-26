"use client";

import { useState } from "react";
import Topbar from "./Topbar";
import PhaseTabs from "./PhaseTabs";
import HeroSection from "./HeroSection";
import TodaySnapshot from "./TodaySnapshot";
import RhythmStrip from "./RhythmStrip";
import Heatmap from "./Heatmap";
import BodyTrend from "./BodyTrend";
import DietCard from "./DietCard";
import CareTeam from "./CareTeam";
import WarningBanner from "./WarningBanner";

export type PhaseKey = 'aarambh' | 'sanjeevani' | 'raksha';

export default function DashboardClient({ userName }: { userName: string }) {
  const [activePhase, setActivePhase] = useState<PhaseKey>('sanjeevani');

  return (
    <div className="dashboard-wrap font-sans">
      <Topbar />
      
      <div className="print-only mb-4">
        <h2 className="font-serif m-0 mb-1 font-medium">Oncologist Report — {userName}</h2>
        <div className="text-[12.5px] text-[#555]">
          Generated {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · Heal Cancer Support · Sanjeevani plan
        </div>
      </div>

      <WarningBanner userName={userName} />

      <PhaseTabs activePhase={activePhase} onPhaseChange={setActivePhase} />
      
      <HeroSection userName={userName} activePhase={activePhase} />

      <TodaySnapshot activePhase={activePhase} />
      
      <RhythmStrip activePhase={activePhase} />
      
      <Heatmap activePhase={activePhase} />
      
      <BodyTrend activePhase={activePhase} />
      
      <DietCard activePhase={activePhase} />
      
      <CareTeam />

      <div className="actions-row">
        <a className="dash-btn btn-primary" href="#">Send today's update on WhatsApp</a>
        <a className="dash-btn btn-outline" href="#">Talk to your Care Companion</a>
        <button className="dash-btn btn-outline ink" onClick={() => window.print()}>Generate oncologist report (PDF)</button>
      </div>

      <div className="disclaimer">
        This dashboard helps you and your care team spot patterns day to day — it isn't a diagnosis and doesn't replace medical advice. The 1–5 scale is reported by your family in plain language, not a clinician's grading. Arm-circumference readings are a simple home measurement, not a body-composition scan. For urgent symptoms, message us on WhatsApp or contact your hospital directly. Automated analysis is planned for a future update and is not active yet.
      </div>
    </div>
  );
}
