import { Home } from "lucide-react";

export function AddressCard() {
  return (
    <div className="p-5 flex items-center justify-between border-2 border-slate-100 rounded-xl bg-white shadow-sm">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
           <Home className="w-5 h-5 text-slate-500" />
        </div>
        <div>
          <h4 className="font-bold text-slate-900 text-sm">Delivering to</h4>
          <p className="text-xs font-medium text-slate-500">packages</p>
        </div>
      </div>
      <button className="text-sm font-extrabold text-pink-600 hover:text-pink-700 transition-colors">
        Add Address
      </button>
    </div>
  );
}
