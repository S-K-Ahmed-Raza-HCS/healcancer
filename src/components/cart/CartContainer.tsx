"use client";

import { useCartStore } from "@/store/cartStore";
import { CartItemCard } from "./CartItemCard";
import { CouponSection } from "./CouponSection";
import { UpsellCard } from "./UpsellCard";
import { AddressCard } from "./AddressCard";
import { CheckoutCard } from "./CheckoutCard";
import { Info, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function CartContainer() {
  const { items, removeItem, totalItems } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 border-t-white"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center max-w-xl mx-auto text-center px-4">
        <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mb-6 border-8 border-slate-100 shadow-inner">
           <ShoppingBag className="w-12 h-12 text-slate-300" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Your cart is empty!</h2>
        <p className="text-slate-500 font-medium mb-8 text-sm">You have no items in your cart. Let's go buy something!</p>
        <Link href="/medicines" className="bg-pink-600 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-pink-200/50 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95">
          Browse Medicines
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Your Cart</h1>
        <span className="bg-slate-100/80 text-slate-600 font-extrabold px-3 py-1 rounded-full text-sm border-2 border-slate-100">{totalItems} Item{totalItems > 1 ? 's' : ''}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
        {/* Left Column: Cart Items */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
          <div className="flex items-center gap-2 text-slate-500 bg-slate-50 p-3 rounded-lg border-2 border-slate-100 w-fit">
            <Info className="w-4 h-4 mb-0.5 opacity-70" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Items requiring prescription will be flagged during checkout</span>
          </div>

          <div className="flex flex-col gap-4 mt-2">
            {items.map((item) => (
              <CartItemCard key={item.id} item={item} onRemove={removeItem} />
            ))}
          </div>

          <p className="text-[10px] leading-relaxed text-slate-400 mt-6 md:mt-10 max-w-2xl px-2 border-l-2 border-slate-200 pl-4 uppercase tracking-widest font-extrabold">
            Tata 1mg is a technology platform to facilitate transaction of business. The products and services are offered for sale by the sellers. The user authorizes the delivery personnel to be his agent for delivery of the goods. For details read <Link href="/terms" className="underline hover:text-slate-600 transition-colors">terms and conditions</Link>
          </p>
        </div>

        {/* Right Column: Summaries & Checkout */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col pt-2 lg:pt-0">
           <CouponSection />
           <UpsellCard />
           
           <div className="my-6 border-b-2 border-dashed border-slate-100" />
           
           <AddressCard />
           <CheckoutCard items={items} />
        </div>
      </div>
    </div>
  );
}
