"use client";

import React, { useCallback, useState } from "react";
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from "@react-google-maps/api";
import { Place, Location } from "./MapsPageContainer";
import { Loader2 } from "lucide-react";

interface GoogleMapContainerProps {
  apiKey: string;
  userLocation: Location | null;
  places: Place[];
  selectedPlace: Place | null;
  onMarkerClick: (place: Place) => void;
}

const mapContainerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 40.7128, // Default to a general location if no user location
  lng: -74.0060,
};

export function GoogleMapContainer({
  apiKey,
  userLocation,
  places,
  selectedPlace,
  onMarkerClick,
}: GoogleMapContainerProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);

  const onLoad = useCallback(function callback(map: google.maps.Map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map: google.maps.Map) {
    setMap(null);
  }, []);

  // Update center when user location or selected place changes
  const center = selectedPlace?.location || userLocation || defaultCenter;
  const zoom = selectedPlace ? 15 : userLocation ? 13 : 11;

  if (loadError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-red-500 p-4 text-center">
        <p className="font-semibold mb-2">Failed to load Google Maps.</p>
        <p className="text-sm">Please check your API key and network connection.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={zoom}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        styles: [
          // Optional: custom map styles can go here for a modern look
        ],
      }}
    >
      {/* User Location Marker */}
      {userLocation && (
        <Marker
          position={userLocation}
          icon={{
            url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          }}
          title="Your Location"
        />
      )}

      {/* Places Markers */}
      {places.map((place) => (
        <Marker
          key={place.id}
          position={place.location}
          icon={{
            url:
              place.type === "hospital"
                ? "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
                : "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
          }}
          title={place.name}
          onClick={() => onMarkerClick(place)}
          animation={
            selectedPlace?.id === place.id
              ? google.maps.Animation.BOUNCE
              : undefined
          }
        >
          {selectedPlace?.id === place.id && (
            <InfoWindow
              onCloseClick={() => onMarkerClick(place)} // Re-clicking selects/deselects or handled in parent
              position={place.location}
            >
              <div className="p-2 max-w-[200px]">
                <h3 className="font-semibold text-gray-900 mb-1">{place.name}</h3>
                <p className="text-xs text-gray-600 mb-2">{place.address}</p>
                <div className="text-xs font-medium text-teal-600">
                  {place.distance.toFixed(1)} km away
                </div>
              </div>
            </InfoWindow>
          )}
        </Marker>
      ))}
    </GoogleMap>
  );
}
