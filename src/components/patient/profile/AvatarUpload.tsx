"use client";

import { useState, useRef } from "react";
import { Upload, X, Loader2, User, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface AvatarUploadProps {
  value: string;
  onChange: (url: string) => void;
}

const DEFAULT_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aria",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Milo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver",
];

export function AvatarUpload({ value, onChange }: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload/patient-avatar", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      onChange(data.secure_url);
    } catch (error) {
      console.error("Error uploading avatar:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="relative group">
          <div className="h-32 w-32 rounded-2xl overflow-hidden bg-gray-100 border-4 border-white shadow-xl relative">
            {value ? (
              <img src={value} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-gray-400">
                <User size={48} />
              </div>
            )}
            {isUploading && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              </div>
            )}
          </div>
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-2 -right-2 bg-teal-600 text-white p-2 rounded-xl shadow-lg hover:bg-teal-700 transition-all border-2 border-white"
            disabled={isUploading}
          >
            <Upload size={16} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        <div className="flex-1 space-y-4 text-center md:text-left">
          <h4 className="font-semibold text-gray-900">Custom Profile Photo</h4>
          <p className="text-sm text-gray-500 max-w-sm">
            Upload a clear photo of yourself. This helps your care team recognize you. (Max 2MB, JPG/PNG)
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              Choose File
            </Button>
            {value && (
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => onChange("")}
                disabled={isUploading}
              >
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <h4 className="font-semibold text-gray-900 mb-4">Or choose from our gallery</h4>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
          {DEFAULT_AVATARS.map((avatar, index) => (
            <button
              key={index}
              type="button"
              onClick={() => onChange(avatar)}
              className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all hover:scale-105 ${
                value === avatar ? "border-teal-500 ring-2 ring-teal-500/20" : "border-gray-100 hover:border-teal-200"
              }`}
            >
              <img src={avatar} alt={`Avatar option ${index + 1}`} className="w-full h-full object-cover" />
              {value === avatar && (
                <div className="absolute inset-0 bg-teal-500/10 flex items-center justify-center">
                  <div className="bg-white rounded-full p-1 shadow-sm">
                    <Check size={12} className="text-teal-600" />
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
