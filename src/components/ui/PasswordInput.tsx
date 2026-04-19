"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput({ name, placeholder, className, required }: { name: string, placeholder?: string, className?: string, required?: boolean }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <input 
        name={name} 
        type={showPassword ? "text" : "password"} 
        placeholder={placeholder} 
        className={className + " pr-10"} 
        required={required} 
      />
      <button
        type="button"
        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
        onClick={() => setShowPassword(!showPassword)}
      >
        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
