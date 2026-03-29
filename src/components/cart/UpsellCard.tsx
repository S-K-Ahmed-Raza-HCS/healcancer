import { Info } from "lucide-react";

export function UpsellCard() {
  return (
    <div className="p-5 border-2 border-slate-100 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-800">Check the health of your vital organs</h3>
        <button><Info className="w-5 h-5 text-slate-400 hover:text-slate-600 transition-colors" /></button>
      </div>

      <label className="flex items-start gap-4 cursor-pointer group">
        <div className="mt-0.5">
          <input type="checkbox" className="w-[18px] h-[18px] rounded border-slate-300 text-pink-600 focus:ring-pink-600 cursor-pointer" />
        </div>
        <div>
          <h4 className="font-bold text-[15px] text-slate-800 leading-snug mb-1.5 group-hover:text-pink-700 transition-colors">Book Good Health Silver Package for just ₹649</h4>
          <p className="text-xs font-medium text-slate-500 mb-3 leading-relaxed pr-2">
            Get the tests done easily from your home. This package will help you in identifying potential disorders and deficiencies at an early stage.
          </p>
          <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded inline-block">Pay later on home sample collection</span>
        </div>
      </label>
    </div>
  );
}
