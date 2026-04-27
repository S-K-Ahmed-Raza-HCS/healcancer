"use client";

import React from "react";
import { Place } from "./MapsPageContainer";
import { Hospital, FlaskConical, MapPin, Star, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface NearbyPlacesListProps {
  places: Place[];
  selectedPlace: Place | null;
  onPlaceSelect: (place: Place) => void;
  loading: boolean;
}

export function NearbyPlacesList({
  places,
  selectedPlace,
  onPlaceSelect,
  loading,
}: NearbyPlacesListProps) {
  if (loading && places.length === 0) {
    return (
      <div className="flex-1 p-6 flex flex-col gap-4 overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse flex gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50/50">
            <div className="w-12 h-12 bg-gray-200 rounded-lg shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
        <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
        <p className="font-medium text-gray-900 mb-1">No facilities found</p>
        <p className="text-sm">Try adjusting your filters or search area.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
      {places.map((place) => (
        <button
          key={place.id}
          onClick={() => onPlaceSelect(place)}
          className={cn(
            "w-full text-left p-4 rounded-xl border transition-all duration-200 group hover:shadow-md",
            selectedPlace?.id === place.id
              ? "border-teal-500 bg-teal-50/50 shadow-sm ring-1 ring-teal-500/20"
              : "border-gray-100 bg-white hover:border-teal-200"
          )}
        >
          <div className="flex items-start gap-4">
            <div className={cn(
              "p-3 rounded-lg shrink-0 transition-colors",
              place.type === "hospital" 
                ? "bg-red-50 text-red-500 group-hover:bg-red-100" 
                : "bg-blue-50 text-blue-500 group-hover:bg-blue-100"
            )}>
              {place.type === "hospital" ? (
                <Hospital className="w-6 h-6" />
              ) : (
                <FlaskConical className="w-6 h-6" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate mb-1" title={place.name}>
                {place.name}
              </h3>
              
              <div className="flex items-center text-xs text-gray-500 mb-2 truncate">
                <MapPin className="w-3.5 h-3.5 mr-1 shrink-0" />
                <span className="truncate" title={place.address}>{place.address}</span>
              </div>
              
              <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-auto">
                <div className="flex items-center text-xs font-medium text-teal-600 bg-teal-50 px-2 py-1 rounded-md">
                  {place.distance.toFixed(1)} km away
                </div>
                
                {place.rating > 0 && (
                  <div className="flex items-center text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
                    <Star className="w-3.5 h-3.5 mr-1 fill-current" />
                    {place.rating.toFixed(1)}
                  </div>
                )}
                
                {place.openNow !== null && (
                  <div className={cn(
                    "flex items-center text-xs font-medium px-2 py-1 rounded-md",
                    place.openNow 
                      ? "text-emerald-600 bg-emerald-50" 
                      : "text-rose-600 bg-rose-50"
                  )}>
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {place.openNow ? "Open Now" : "Closed"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
