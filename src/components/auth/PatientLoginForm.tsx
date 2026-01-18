"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

export function PatientLoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password");
      setIsLoading(false);
    } else {
      router.push("/services/cancer/cancer-analysis");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-200">
          {error}
        </div>
      )}
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Email Address</label>
        <input 
          name="email"
          type="email" 
          required 
          className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#374151] mb-1">Password</label>
        <input 
          name="password"
          type="password" 
          required 
          className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1D5DB] focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] outline-none text-[#111827] placeholder-[#6B7280] transition-colors"
          placeholder="••••••••"
        />
      </div>
      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full bg-[#111827] text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-70 flex justify-center items-center"
      >
        {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "Sign In"}
      </button>
    </form>
  );
}
