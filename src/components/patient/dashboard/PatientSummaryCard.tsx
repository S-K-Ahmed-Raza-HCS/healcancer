"use client";

import React from 'react';
import { User, MapPin, Phone } from 'lucide-react';
import Image from 'next/image';

interface PatientSummaryCardProps {
  data: {
    name: string;
    patientId: string;
    profileImage: string | null;
    location: string;
    phone: string;
  };
}

export function PatientSummaryCard({ data }: PatientSummaryCardProps) {
  return (
    <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-6 md:gap-10 animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="h-24 w-24 md:h-32 md:w-32 bg-teal-50 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-lg shrink-0">
        {data.profileImage ? (
          <img 
            src={data.profileImage} 
            alt={data.name} 
            className="h-full w-full object-cover"
          />
        ) : (
          <User className="text-teal-600 w-12 h-12 md:w-16 md:h-16" />
        )}
      </div>

      <div className="flex-1 text-center md:text-left space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
          Welcome, {data.name.split(' ')[0]}.
        </h1>
        <div className="flex flex-wrap justify-center md:justify-start gap-3 items-center text-sm font-medium text-gray-500">
          <span className="bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
            ID: {data.patientId}
          </span>
          <div className="flex items-center gap-1">
            <MapPin size={14} className="text-teal-600" />
            {data.location}
          </div>
          <div className="flex items-center gap-1">
            <Phone size={14} className="text-teal-600" />
            {data.phone}
          </div>
        </div>
        <p className="text-teal-700/80 font-medium italic pt-2">
          "We understand your situation. No need to panic. We will guide you step by step."
        </p>
      </div>
    </div>
  );
}
