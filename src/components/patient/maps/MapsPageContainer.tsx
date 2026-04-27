"use client";

import React, { useState, useEffect, useCallback } from "react";
import { GoogleMapContainer } from "./GoogleMapContainer";
import { NearbyPlacesList } from "./NearbyPlacesList";
import { FilterBar } from "./FilterBar";
import { PlaceDetailsModal } from "./PlaceDetailsModal";
import { MapPinOff, Loader2 } from "lucide-react";

export interface Location {
  lat: number;
  lng: number;
}

export interface Place {
  id: string;
  name: string;
  address: string;
  location: Location;
  rating: number;
  openNow: boolean | null;
  distance: number;
  type: "hospital" | "lab";
}

interface MapsPageContainerProps {
  apiKey: string;
}

export function MapsPageContainer({ apiKey }: MapsPageContainerProps) {
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [filterType, setFilterType] = useState<"hospital" | "laboratory" | "both">("both");
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Get user's location
  useEffect(() => {
    if ("geolocation" in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationError("Please enable location services to find nearby facilities.");
          setLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocationError("Geolocation is not supported by your browser.");
    }
  }, []);

  // Fetch places when location or filter changes
  useEffect(() => {
    if (!userLocation) return;

    const fetchNearbyPlaces = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const response = await fetch("/api/maps/nearby-places", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lat: userLocation.lat,
            lng: userLocation.lng,
            type: filterType,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch places");
        }

        const data = await response.json();
        setPlaces(data.places || []);
        
        // Deselect if currently selected place is no longer in the list
        if (selectedPlace && !data.places.find((p: Place) => p.id === selectedPlace.id)) {
          setSelectedPlace(null);
        }
      } catch (error) {
        console.error(error);
        setFetchError("Failed to fetch nearby places. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    // Debounce the fetch slightly
    const timeoutId = setTimeout(() => {
      fetchNearbyPlaces();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [userLocation, filterType]);

  const handlePlaceSelect = useCallback((place: Place) => {
    setSelectedPlace(place);
  }, []);

  if (locationError && !userLocation) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <MapPinOff className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Location Required</h3>
        <p className="text-gray-500 max-w-md">{locationError}</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-none p-4 border-b border-gray-100 flex items-center justify-between bg-white z-10">
        <FilterBar filterType={filterType} onFilterChange={setFilterType} />
        {loading && (
          <div className="flex items-center text-teal-600 text-sm font-medium gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Finding nearby...</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        <div className="h-[40vh] lg:h-full lg:flex-[7] relative">
          {!userLocation && loading && (
            <div className="absolute inset-0 bg-gray-50 flex items-center justify-center z-10">
              <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
            </div>
          )}
          <GoogleMapContainer
            apiKey={apiKey}
            userLocation={userLocation}
            places={places}
            selectedPlace={selectedPlace}
            onMarkerClick={handlePlaceSelect}
          />
        </div>

        <div className="h-[60vh] lg:h-full lg:flex-[3] bg-white border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col overflow-hidden">
          {fetchError ? (
            <div className="p-8 text-center text-red-500">{fetchError}</div>
          ) : (
            <NearbyPlacesList
              places={places}
              selectedPlace={selectedPlace}
              onPlaceSelect={handlePlaceSelect}
              loading={loading}
            />
          )}
        </div>
      </div>

      <PlaceDetailsModal
        place={selectedPlace}
        onClose={() => setSelectedPlace(null)}
      />
    </div>
  );
}
