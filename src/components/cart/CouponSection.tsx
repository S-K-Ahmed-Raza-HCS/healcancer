import { Percent, ChevronRight } from "lucide-react";

export function CouponSection() {
  return (
    <button className="w-full flex items-center justify-between p-4 border-2 border-slate-100 rounded-xl bg-white hover:border-pink-300 transition-all group shadow-sm active:scale-[0.99]">
      <div className="flex items-center gap-3">
        <Percent className="w-5 h-5 text-slate-600 group-hover:text-pink-600 transition-colors" />
        <span className="text-sm font-bold text-slate-800 group-hover:text-pink-600 transition-colors">Apply coupon</span>
      </div>
      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-pink-600 transition-colors group-hover:translate-x-1" />
    </button>
  );
}
