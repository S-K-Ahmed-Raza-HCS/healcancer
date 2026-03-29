"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useEffect, useState } from "react";

export function CartButton({ textColor }: { textColor: string }) {
  const totalItems = useCartStore((state) => state.totalItems);
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Link href="/cart" className={`relative p-2 flex items-center justify-center ${textColor} hover:opacity-80 transition-opacity`}>
      <ShoppingCart className="w-6 h-6" />
      {mounted && totalItems > 0 && (
        <span className="absolute top-0 right-0 -mt-1 -mr-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-[11px] font-bold text-white shadow-sm ring-2 ring-white">
          {totalItems}
        </span>
      )}
    </Link>
  );
}
