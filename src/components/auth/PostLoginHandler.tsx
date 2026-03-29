"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

export default function PostLoginHandler() {
  const { status } = useSession();
  const router = useRouter();
  const addItem = useCartStore(state => state.addItem);
  const handled = useRef(false);

  useEffect(() => {
    if (status === "authenticated" && !handled.current) {
      const redirectUrl = sessionStorage.getItem("post_login_redirect");
      const pendingCartItemStr = sessionStorage.getItem("pending_cart_item");

      if (redirectUrl) {
        handled.current = true;
        
        if (pendingCartItemStr) {
          try {
            const item = JSON.parse(pendingCartItemStr);
            addItem(item);
          } catch (e) {
            console.error("Failed to parse pending cart item", e);
          }
        }
        
        // Clear storage to prevent loop
        sessionStorage.removeItem("post_login_redirect");
        sessionStorage.removeItem("pending_cart_item");
        
        // Execute Redirect
        router.push(redirectUrl);
      }
    }
  }, [status, router, addItem]);

  return null; 
}
