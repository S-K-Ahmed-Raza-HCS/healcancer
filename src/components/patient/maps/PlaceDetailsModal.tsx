"use client";

import React from "react";
import { Place } from "./MapsPageContainer";
import { X, MapPin, Navigation, Star, Clock, Phone, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlaceDetailsModalProps {
  place: Place | null;
  onClose: () => void;
}

export function PlaceDetailsModal({ place, onClose }: PlaceDetailsModalProps) {
  if (!place) return null;

  const handleOpenGoogleMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${place.location.lat},${place.location.lng}&query_place_id=${place.id}`;
    window.open(url, "_blank");
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] lg:hidden"
        onClick={onClose}
      />
      <div className="fixed bottom-0 left-0 right-0 lg:bottom-auto lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-full lg:max-w-md bg-white lg:rounded-2xl rounded-t-2xl shadow-2xl z-[101] border border-gray-100 animate-in slide-in-from-bottom lg:slide-in-from-bottom-0 lg:zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className={cn(
              "px-2 py-1 rounded text-xs font-bold uppercase tracking-wider",
              place.type === "hospital" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
            )}>
              {place.type}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-900 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2 leading-tight">
            {place.name}
          </h2>
          
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3 text-sm text-gray-600">
              <MapPin className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
              <span>{place.address}</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-sm font-medium text-teal-700 bg-teal-50 px-3 py-1.5 rounded-lg">
                <Navigation className="w-4 h-4" />
                {place.distance.toFixed(1)} km away
              </div>
              
              {place.rating > 0 && (
                <div className="flex items-center gap-1.5 text-sm font-medium text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg">
                  <Star className="w-4 h-4 fill-current" />
                  {place.rating.toFixed(1)}
                </div>
              )}
            </div>

            {place.openNow !== null && (
              <div className="flex items-center gap-3 text-sm">
                <Clock className={cn("w-5 h-5 shrink-0", place.openNow ? "text-emerald-500" : "text-rose-500")} />
                <span className={cn("font-medium", place.openNow ? "text-emerald-600" : "text-rose-600")}>
                  {place.openNow ? "Currently Open" : "Currently Closed"}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button 
              onClick={handleOpenGoogleMaps}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm shadow-teal-600/20"
            >
              <Navigation className="w-5 h-5" />
              Get Directions
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
