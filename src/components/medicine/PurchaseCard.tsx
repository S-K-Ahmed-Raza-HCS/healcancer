"use client";

import { useState } from "react";
import { ShoppingCart, Loader2, CheckCircle2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

interface PurchaseCardProps {
  id: string;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  discount: number;
  stock: boolean;
}

export default function PurchaseCard({ id, name, image, price, originalPrice, discount, stock }: PurchaseCardProps) {
  const [qty, setQty] = useState(1);
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const addItem = useCartStore((state) => state.addItem);
  
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    if (!stock) return;
    
    setIsAdding(true);
    const cartItem = {
      id,
      name,
      price,
      originalPrice,
      discount,
      stock,
      pack: "Standard Pack", // Mock pack logic
      quantity: qty,
      image,
    };

    if (status === "unauthenticated") {
      sessionStorage.setItem("pending_cart_item", JSON.stringify(cartItem));
      sessionStorage.setItem("post_login_redirect", pathname);
      router.push("/patient/login");
    } else {
      addItem(cartItem);
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
        setIsAdding(false);
      }, 1500);
    }
  };

  return (
    <div className={`bg-white rounded-2xl border ${stock ? 'border-pink-200 shadow-xl shadow-pink-100/50 relative overflow-hidden' : 'border-slate-200 shadow-sm'}`}>
      
      {/* Accent Top Bar */}
      {stock && (
         <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-pink-400 to-pink-600" />
      )}
      
      <div className={`p-6 md:p-8 ${!stock ? "grayscale opacity-80 pointer-events-none" : ""}`}>
        {discount > 0 && (
          <div className="mb-3 inline-block">
            <span className="text-sm font-extrabold text-green-700 bg-green-100 border border-green-200/60 px-2.5 py-1 rounded tracking-widest shadow-sm">
              {discount}% OFF
            </span>
          </div>
        )}
        
        <div className="flex items-end gap-3 mb-1">
          <span className="text-4xl font-black text-slate-900 tracking-tight">₹{price}</span>
          {originalPrice > price && (
            <span className="text-xl font-bold text-slate-400 line-through mb-1.5 decoration-slate-300">₹{originalPrice}</span>
          )}
        </div>
        <p className="text-xs font-semibold text-slate-400 mb-8 tracking-wide">Inclusive of all taxes</p>

        {/* Quantity */}
        <div className="flex flex-col gap-2 mb-8">
           <span className="text-sm font-bold text-slate-700">Select Quantity</span>
           <div className="flex items-center justify-between p-3 bg-slate-50/80 rounded-xl border border-slate-200 shadow-inner">
             <div className="flex items-center gap-4">
               <button 
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  disabled={!stock || qty <= 1}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm hover:border-pink-300 hover:text-pink-600 disabled:opacity-50 transition-all font-bold text-lg text-slate-600 active:scale-95"
                  aria-label="Decrease quantity"
               >
                 -
               </button>
               <span className="font-black text-xl text-slate-800 w-6 text-center">{qty}</span>
               <button 
                  onClick={() => setQty(qty + 1)}
                  disabled={!stock || qty >= 5}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm hover:border-pink-300 hover:text-pink-600 disabled:opacity-50 transition-all font-bold text-lg text-slate-600 active:scale-95"
                  aria-label="Increase quantity"
               >
                 +
               </button>
             </div>
             <span className="text-xs font-semibold text-slate-400">Max 5 units</span>
           </div>
        </div>

        {/* CTA */}
        <button 
          disabled={!stock || isAdding || added}
          onClick={handleAddToCart}
          className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all text-lg ${
            added
              ? "bg-green-600 text-white shadow-md cursor-default pointer-events-none"
              : stock 
                ? "bg-pink-600 hover:bg-pink-700 text-white shadow-lg active:scale-[0.98] active:shadow-sm" 
                : "bg-slate-200 text-slate-500 cursor-not-allowed"
          }`}
        >
          {added ? (
             <>
               <CheckCircle2 className="w-6 h-6 animate-in zoom-in duration-300" /> ADDED
             </>
          ) : isAdding ? (
             <Loader2 className="w-6 h-6 animate-spin" />
          ) : stock ? (
             <>
               <ShoppingCart className="w-6 h-6" /> ADD TO CART
             </>
          ) : "OUT OF STOCK"}
        </button>
      </div>
      
      {/* Delivery Banner */}
      <div className={`bg-slate-50 border-t border-slate-200 p-5 rounded-b-2xl text-center text-sm ${!stock ? "grayscale opacity-80" : ""}`}>
         {stock ? (
           <p className="text-slate-600 font-medium">Standard delivery by <br/><span className="font-extrabold text-slate-800 text-pink-700 mt-1 block tracking-wide">Tomorrow, 10 PM</span></p>
         ) : (
           <p className="text-amber-700 font-bold text-sm tracking-wide">We'll let you know when it's back!</p>
         )}
      </div>
    </div>
  );
}
