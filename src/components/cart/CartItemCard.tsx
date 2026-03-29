import { type CartItem } from "@/store/cartStore";
import Image from "next/image";

interface CartItemCardProps {
  item: CartItem;
  onRemove: (id: string) => void;
}

export function CartItemCard({ item, onRemove }: CartItemCardProps) {
  const isOutOfStock = !item.stock;

  return (
    <div className={`p-4 border rounded-xl flex gap-4 bg-white relative overflow-hidden transition-all duration-300 ${isOutOfStock ? 'border-red-200 opacity-80 grayscale-[0.3]' : 'border-slate-200 hover:border-pink-200 hover:shadow-md'}`}>
      
      {/* Product Image */}
      <div className="w-[88px] h-[88px] bg-slate-50 border border-slate-100 rounded-lg flex-shrink-0 relative overflow-hidden flex items-center justify-center p-2">
         <Image src={`/images/${item.image}.webp`} alt={item.name} fill sizes="88px" className="object-contain mix-blend-multiply p-2" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between">
         <div>
           <h4 className="font-bold text-slate-900 text-sm md:text-[15px] mb-1 truncate pr-4">{item.name}</h4>
           <p className="text-xs text-slate-500 mb-2">{item.pack || "Standard Pack"}</p>
         </div>
         
         {isOutOfStock ? (
            <span className="inline-block bg-red-100 text-red-600 font-extrabold text-[10px] px-2 py-0.5 rounded tracking-wider uppercase w-fit border border-red-200">
              Out of stock
            </span>
         ) : (
           <div className="flex items-center gap-2 mt-auto">
             <span className="font-black text-slate-900 text-lg tracking-tight">₹{(item.price || 0) * (item.quantity || 1)}</span>
             {(item.originalPrice || 0) > (item.price || 0) && (
               <span className="text-sm font-semibold text-slate-400 line-through decoration-slate-300">₹{(item.originalPrice || 0) * (item.quantity || 1)}</span>
             )}
             {(item.discount || 0) > 0 && (
               <span className="text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-100 px-1.5 py-0.5 rounded shadow-sm">{item.discount}% off</span>
             )}
           </div>
         )}
      </div>

      <div className="flex flex-col items-end justify-center ml-2 border-l border-slate-100 pl-4">
         <button 
           onClick={() => onRemove(item.id)}
           className="text-xs font-bold bg-white border-2 border-red-100 text-red-500 px-4 py-2 rounded-lg hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm active:scale-95 whitespace-nowrap"
         >
           Remove
         </button>
      </div>
    </div>
  );
}
