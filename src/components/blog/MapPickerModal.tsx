'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { X, Search, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MapPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectLocation: (locationUrl: string) => void;
    apiKey: string;
    initialValue?: string;
}

const mapContainerStyle = {
    width: '100%',
    height: '100%',
};

const defaultCenter = {
    lat: 20.5937, // Center of India
    lng: 78.9629,
};

const LIBRARIES: any = ["places"];

function MapPickerContent({ isOpen, onClose, onSelectLocation, apiKey, initialValue }: MapPickerModalProps) {
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-picker-script',
        googleMapsApiKey: apiKey,
        libraries: LIBRARIES,
    });

    const [center, setCenter] = useState(defaultCenter);
    const [markerPos, setMarkerPos] = useState<google.maps.LatLngLiteral | null>(null);
    const [selectedAddress, setSelectedAddress] = useState('');
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const autocompleteInputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef<any>(null);

    // Parse initial coordinates if they exist
    useEffect(() => {
        if (initialValue) {
            // Try matching google maps link: https://www.google.com/maps/?q=lat,lng
            const qMatch = initialValue.match(/q=([-\d.]+),([-\d.]+)/);
            if (qMatch) {
                const lat = parseFloat(qMatch[1]);
                const lng = parseFloat(qMatch[2]);
                if (!isNaN(lat) && !isNaN(lng)) {
                    setCenter({ lat, lng });
                    setMarkerPos({ lat, lng });
                    return;
                }
            }

            // Try matching standard lat,lng string
            const commaMatch = initialValue.split(',');
            if (commaMatch.length === 2) {
                const lat = parseFloat(commaMatch[0]);
                const lng = parseFloat(commaMatch[1]);
                if (!isNaN(lat) && !isNaN(lng)) {
                    setCenter({ lat, lng });
                    setMarkerPos({ lat, lng });
                    return;
                }
            }
        }

        // Fallback to geolocation if no initial value
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setCenter(coords);
                    setMarkerPos(coords);
                },
                (err) => console.log('Geolocation permission denied', err),
                { timeout: 5000 }
            );
        }
    }, [initialValue, isOpen]);

    // Setup Places Autocomplete when map and script is loaded
    useEffect(() => {
        if (!isLoaded || !autocompleteInputRef.current) return;

        const options = {
            fields: ['formatted_address', 'geometry', 'name'],
        };

        autocompleteRef.current = new window.google.maps.places.Autocomplete(
            autocompleteInputRef.current,
            options
        );

        autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current.getPlace();
            if (place.geometry && place.geometry.location) {
                const lat = place.geometry.location.lat();
                const lng = place.geometry.location.lng();
                const coords = { lat, lng };
                setCenter(coords);
                setMarkerPos(coords);
                setSelectedAddress(place.formatted_address || place.name || '');
                if (map) {
                    map.panTo(coords);
                    map.setZoom(16);
                }
            }
        });

        return () => {
            if (window.google && window.google.maps && window.google.maps.event) {
                window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
            }
        };
    }, [isLoaded, map]);

    const onMapClick = useCallback((e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
            const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
            setMarkerPos(coords);
            reverseGeocode(coords);
        }
    }, []);

    const onMarkerDragEnd = useCallback((e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
            const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
            setMarkerPos(coords);
            reverseGeocode(coords);
        }
    }, []);

    const reverseGeocode = (coords: google.maps.LatLngLiteral) => {
        if (!window.google) return;
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: coords }, (results, status) => {
            if (status === 'OK' && results && results[0]) {
                setSelectedAddress(results[0].formatted_address);
            } else {
                setSelectedAddress(`Location: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
            }
        });
    };

    const handleConfirm = () => {
        if (markerPos) {
            const locationUrl = `https://www.google.com/maps/?q=${markerPos.lat},${markerPos.lng}`;
            onSelectLocation(locationUrl);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col h-[80vh] animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                            <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">Select Office Location</h3>
                            <p className="text-xs text-slate-500">Search for your address or click directly on the map.</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search Inbox Box */}
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                        <input
                            ref={autocompleteInputRef}
                            type="text"
                            placeholder="Search city, hospital, clinic, or street address..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-900 shadow-sm"
                        />
                    </div>
                </div>

                {/* Map Area */}
                <div className="flex-1 relative bg-slate-100">
                    {loadError ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-red-500">
                            <p className="font-bold">Failed to load Google Maps.</p>
                            <p className="text-sm mt-1">Please verify your GEMINI_API_KEY supports Google Maps Services.</p>
                        </div>
                    ) : !isLoaded ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="flex flex-col items-center gap-3">
                                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                <span className="text-sm text-slate-500 font-medium">Loading Interactive Map...</span>
                            </div>
                        </div>
                    ) : (
                        <GoogleMap
                            mapContainerStyle={mapContainerStyle}
                            center={center}
                            zoom={markerPos ? 15 : 5}
                            onClick={onMapClick}
                            onLoad={setMap}
                            options={{
                                disableDefaultUI: false,
                                zoomControl: true,
                                mapTypeControl: false,
                                streetViewControl: false,
                                fullscreenControl: false,
                            }}
                        >
                            {markerPos && (
                                <Marker
                                    position={markerPos}
                                    draggable={true}
                                    onDragEnd={onMarkerDragEnd}
                                    animation={window.google?.maps?.Animation?.DROP}
                                />
                            )}
                        </GoogleMap>
                    )}
                </div>

                {/* Address Display and Confirm Footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex-1 w-full text-slate-700 text-sm flex items-start gap-2 bg-white p-3 rounded-xl border border-slate-200/60 shadow-inner">
                        <MapPin className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <p className="font-medium truncate max-w-lg">
                            {selectedAddress || 'No location picked yet (click map to pin)'}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={onClose}
                            className="h-10 px-5 border-slate-200 text-slate-700 bg-white"
                        >
                            Cancel
                        </Button>
                        <Button 
                            type="button"
                            onClick={handleConfirm}
                            disabled={!markerPos}
                            className="h-10 px-5 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-colors w-full sm:w-auto"
                        >
                            Confirm Location
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function MapPickerModal(props: MapPickerModalProps) {
    if (!props.isOpen || !props.apiKey) return null;
    return <MapPickerContent {...props} />;
}
