"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NavigationGuard() {
  const router = useRouter();

  useEffect(() => {
    // Push dummy state to the history stack
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      // Redirect to home when back navigation is detected
      router.replace("/");
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [router]);

  return null;
}
