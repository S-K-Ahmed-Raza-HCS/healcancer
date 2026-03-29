import { ShieldCheck, Percent, Truck, Building2, Stethoscope, Beaker } from "lucide-react";

export default function MedicineSidebarExtras() {
  return (
    <div className="space-y-6">
      
      {/* Book Lab Test Banner */}
      <div className="bg-gradient-to-r from-brand-lime/30 to-white border border-brand-lime/40 rounded-xl p-5 flex items-center justify-between shadow-sm cursor-pointer hover:shadow-md transition-shadow">
        <div className="flex items-center gap-4 text-slate-800">
           <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-inner text-amber-500">
             <Beaker className="w-6 h-6" />
           </div>
           <div>
             <h4 className="font-extrabold text-sm tracking-tight text-slate-900">Book Lab Test Online</h4>
             <p className="text-xs text-slate-500 font-semibold mt-0.5">Known as accurate reporting</p>
           </div>
        </div>
      </div>

      {/* Consult Doctor Banner */}
      <div className="bg-gradient-to-r from-sky-50 to-white border border-sky-100 rounded-xl p-5 flex items-center justify-between shadow-sm cursor-pointer hover:shadow-md transition-shadow">
        <div className="flex items-center gap-4 text-slate-800">
           <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-inner text-sky-500">
             <Stethoscope className="w-6 h-6" />
           </div>
           <div>
             <h4 className="font-extrabold text-sm tracking-tight text-slate-900">Consult a Doctor Online</h4>
             <p className="text-xs text-slate-500 font-semibold mt-0.5">Chat with best specialists</p>
           </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-center gap-5 shadow-sm text-center">
         <div className="flex flex-col items-center gap-2 max-w-[80px]">
           <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100">
             <ShieldCheck className="w-5 h-5" />
           </div>
           <span className="text-xs font-extrabold text-slate-600 leading-tight">Authentic Products</span>
         </div>
         <div className="flex flex-col items-center gap-2 max-w-[80px]">
           <div className="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center text-pink-600 shadow-sm border border-pink-100">
             <Percent className="w-5 h-5" />
           </div>
           <span className="text-xs font-extrabold text-slate-600 leading-tight">Great Savings</span>
         </div>
         <div className="flex flex-col items-center gap-2 max-w-[80px]">
           <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
             <Truck className="w-5 h-5" />
           </div>
           <span className="text-xs font-extrabold text-slate-600 leading-tight">Fast Delivery</span>
         </div>
      </div>
      
      {/* Content Meta */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h4 className="font-extrabold text-slate-800 mb-2">Content Details</h4>
        <p className="text-xs font-bold text-slate-400 mb-5 tracking-wide uppercase">Last updated: <span className="text-slate-600 ml-1">01 Jan 2026</span></p>
        
        <div className="flex items-start gap-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100/50">
          <Building2 className="w-8 h-8 text-amber-500 shrink-0" />
          <p className="text-xs text-slate-600 font-bold leading-relaxed">
            We provide you with authentic, trustworthy and relevant information.
          </p>
        </div>
      </div>

      {/* Ad Placeholder Banner */}
      <div className="bg-gradient-to-br from-slate-100 to-slate-50 rounded-2xl border border-slate-200 h-64 flex flex-col items-center justify-center text-slate-400 p-4 shadow-inner relative overflow-hidden group hover:border-slate-300 transition-colors cursor-pointer">
         <div className="absolute inset-0 bg-white/20 group-hover:bg-white/40 transition-colors" />
         <span className="text-xs font-black uppercase tracking-widest mb-3 text-slate-400 z-10">Advertisement</span>
         <p className="text-xs text-center max-w-[180px] font-bold text-slate-500 z-10">Space reserved for partnered brands.</p>
      </div>

    </div>
  );
}
