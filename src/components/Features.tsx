import { TrendingUp, Pill, LineChart, CheckCircle2, Clock, Circle } from 'lucide-react';

export default function Features() {
  return (
    <section id="features" className="pt-10 pb-20 lg:pt-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 space-y-6">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Integrated Core Navigation Features
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            By matching advanced computational triage systems alongside human support coordinators, our platform addresses the critical structural challenges modern cancer patients face.
          </p>
          <div className="space-y-4 pt-2">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center mt-1 shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Cost & Scheme Navigator</h4>
                <p className="text-xs text-slate-500">Matches personal patient records automatically with local public medical grants and central relief policies.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mt-1 shrink-0">
                <Pill className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Generic Price Comparisons</h4>
                <p className="text-xs text-slate-500">Compares alternative oncology formulations automatically to provide options with verified pharmacies.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mt-1 shrink-0">
                <LineChart className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Recovery Metrics Charting</h4>
                <p className="text-xs text-slate-500">Generates clean health improvement graphs from follow-up records to track ongoing treatment progress.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl text-white font-mono text-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
            </div>
            <span className="text-slate-500 text-[10px]">HCS_NAVIGATOR_ENGINE // ACTIVE</span>
          </div>
          
          <div className="space-y-4">
            <p className="text-indigo-400">&gt; Loading patient treatment lifecycle profile...</p>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <p className="text-slate-400 font-sans text-xs">Patient Profile: <span className="text-white font-bold">Ahmad</span></p>
              <p className="text-slate-400 font-sans text-xs">Assigned Risk Layer: <span className="text-red-500 font-bold">High (Escalated to Caregiver Contact list)</span></p>
              <p className="text-slate-400 font-sans text-xs">Action Roadmap Status:</p>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-sans pt-1">
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-emerald-400 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-2 shrink-0" /> Local Lab Identified
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-emerald-400 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-2 shrink-0" /> Cost Sheet Generated
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-amber-400 flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-2 shrink-0" /> Scheme Verification Pending
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800 text-slate-500 flex items-center">
                  <Circle className="w-3.5 h-3.5 mr-2 shrink-0" /> Pharmacy Delivery System
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-[10px]">RECOVERY CHART GENERATED ENGINE GRAPH OVER 45 DAYS:</p>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-sans text-slate-400 text-[11px] space-y-1">
                <p>Health Trend Line: [📈 Continuous Patient Improvement Profile Indicator]</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
