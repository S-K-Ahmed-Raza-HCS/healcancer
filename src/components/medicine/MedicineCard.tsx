import { ShieldCheck } from "lucide-react";

interface MedicineCardProps {
  title: string;
  brand: string;
  price: number;
  originalPrice: number;
  discountBadge?: string;
}

export default function MedicineCard({ 
  title, 
  brand, 
  price, 
  originalPrice, 
  discountBadge 
}: MedicineCardProps) {
  return (
    <div className="min-w-[280px] w-[280px] p-5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-pink-200 hover:shadow-xl hover:shadow-pink-100/50 hover:-translate-y-1 transition-all duration-300 shrink-0 cursor-pointer flex flex-col">
      <h3 className="font-semibold text-slate-800 mb-2 line-clamp-2 h-12 leading-snug">{title}</h3>
      <div className="flex items-center justify-between text-xs text-slate-500 mb-5 bg-slate-50/80 border border-slate-100 p-2 rounded-lg">
         <div className="flex items-center gap-2">
            <span className="bg-slate-200/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-600 block">LAB</span>
            <span className="truncate max-w-[100px] font-medium">{brand}</span>
         </div>
         <span className="flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60 shadow-sm">
           <ShieldCheck className="w-3.5 h-3.5" />
           SAFE
         </span>
      </div>
      <div className="mt-auto flex items-center gap-3">
        <span className="text-xl font-extrabold text-slate-900">₹{price}</span>
        <span className="text-sm text-slate-400 font-medium line-through">₹{originalPrice}</span>
        {discountBadge && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 border border-emerald-200 px-2 py-1 rounded ml-auto">
            {discountBadge}
          </span>
        )}
      </div>
    </div>
  );
}
