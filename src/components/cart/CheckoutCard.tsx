import { type CartItem } from "@/store/cartStore";

interface CheckoutCardProps {
  items: CartItem[];
}

export function CheckoutCard({ items }: CheckoutCardProps) {
  const inStockItems = items.filter(i => i.stock);
  const isCheckoutDisabled = inStockItems.length === 0;

  const totalOriginalPrice = inStockItems.reduce((acc, curr) => acc + ((curr.originalPrice || curr.price || 0) * (curr.quantity || 1)), 0);
  const totalPrice = inStockItems.reduce((acc, curr) => acc + ((curr.price || 0) * (curr.quantity || 1)), 0);
  const totalDiscount = totalOriginalPrice - totalPrice;

  return (
    <div className="p-6 border-2 border-slate-100 rounded-xl bg-white shadow-sm mt-4 sticky top-6">
      <h3 className="font-bold text-slate-800 text-lg mb-5 tracking-tight">Price Details</h3>
      
      <div className="space-y-4 mb-6">
         <div className="flex justify-between items-center text-slate-600 text-[15px] font-medium">
            <span>Price ({inStockItems.length} items)</span>
            <span className="font-bold">₹{totalOriginalPrice}</span>
         </div>
         {totalDiscount > 0 && (
           <div className="flex justify-between items-center text-teal-600 text-[15px] font-medium">
              <span>Discount</span>
              <span className="font-bold">- ₹{totalDiscount}</span>
           </div>
         )}
         <div className="flex justify-between items-center text-slate-600 text-[15px] font-medium">
            <span>Delivery Charges</span>
            <span className="font-bold text-teal-600">FREE</span>
         </div>
      </div>

      <div className="border-t-2 border-dashed border-slate-200 py-5 mb-6">
         <div className="flex justify-between items-center">
            <span className="font-black text-slate-900 text-lg uppercase tracking-wider">Total Amount</span>
            <span className="font-black text-slate-900 text-2xl tracking-tight">₹{totalPrice}</span>
         </div>
         {totalDiscount > 0 && (
           <p className="text-[13px] font-extrabold text-teal-600 mt-2 tracking-wide uppercase">You will save ₹{totalDiscount} on this order</p>
         )}
      </div>

      <button 
        disabled={isCheckoutDisabled}
        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all text-lg shadow-md active:scale-[0.98] ${
          isCheckoutDisabled 
            ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
            : "bg-pink-600 hover:bg-pink-700 text-white shadow-pink-200"
        }`}
      >
        Continue
      </button>

      {isCheckoutDisabled && items.length > 0 && (
        <p className="text-xs text-center text-red-500 font-bold mt-4 px-2">
          Checkout is disabled because all items in your cart are currently out of stock.
        </p>
      )}
    </div>
  );
}
