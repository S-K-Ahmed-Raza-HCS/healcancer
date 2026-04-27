import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

function getDistanceInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

type PlacesApiStatus =
  | "OK"
  | "ZERO_RESULTS"
  | "OVER_QUERY_LIMIT"
  | "REQUEST_DENIED"
  | "INVALID_REQUEST"
  | "UNKNOWN_ERROR";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "PATIENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { lat, lng, type } = body;

    if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json({ error: "Invalid location" }, { status: 400 });
    }

    // Support a dedicated server key (recommended) but keep GEMINI_API_KEY fallback
    const apiKey = process.env.GOOGLE_MAPS_SERVER_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Missing Google Maps API Key");
      return NextResponse.json({ error: "Configuration error" }, { status: 500 });
    }

    const radius = 10000; // 10km
    const resultsMap = new Map();

    const fetchPlaces = async (params: Record<string, string>) => {
      const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
      url.searchParams.append("location", `${lat},${lng}`);
      url.searchParams.append("radius", radius.toString());
      url.searchParams.append("key", apiKey);
      
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.append(key, value);
      }

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch places");
      const data = await res.json();

      const status: PlacesApiStatus | undefined = data?.status;
      if (!status) {
        throw new Error("Unexpected Google Places response (missing status)");
      }

      if (status === "OK" || status === "ZERO_RESULTS") {
        return data.results || [];
      }

      // Surface the real reason instead of silently returning []
      const msg =
        data?.error_message ||
        `Google Places error: ${status}. Check that Places API is enabled and the server API key isn't restricted to HTTP referrers.`;
      throw new Error(msg);
    };

    const hospitalRequests = [];
    const labRequests = [];

    if (type === "hospital" || type === "both") {
      hospitalRequests.push(fetchPlaces({ keyword: "hospital clinic medical" }));
      hospitalRequests.push(fetchPlaces({ type: "hospital" }));
    }

    if (type === "laboratory" || type === "both") {
      labRequests.push(fetchPlaces({ keyword: "lab laboratory diagnostics" }));
    }

    const hospitalResults = await Promise.all(hospitalRequests);
    const labResults = await Promise.all(labRequests);
    
    // Helper to determine type securely
    const determineType = (place: any, defaultType: "hospital" | "lab") => {
      const name = (place.name || "").toLowerCase();
      const types = place.types || [];
      
      const isHospital = types.includes("hospital") || name.includes("hospital") || name.includes("clinic") || types.includes("health");
      const isLab = types.includes("laboratory") || name.includes("lab") || name.includes("diagnostic");
      
      if (defaultType === "hospital") {
        return isHospital ? "hospital" : "lab";
      } else {
        return isLab ? "lab" : "hospital";
      }
    };

    // Merge and deduplicate hospitals
    for (const places of hospitalResults) {
      for (const place of places) {
        if (!resultsMap.has(place.place_id)) {
          const placeLat = place.geometry?.location?.lat;
          const placeLng = place.geometry?.location?.lng;
          
          if (placeLat && placeLng) {
            resultsMap.set(place.place_id, {
              id: place.place_id,
              name: place.name,
              address: place.vicinity || place.formatted_address || "Address not available",
              location: { lat: placeLat, lng: placeLng },
              rating: place.rating || 0,
              openNow: place.opening_hours?.open_now ?? null,
              distance: getDistanceInKm(lat, lng, placeLat, placeLng),
              type: determineType(place, "hospital")
            });
          }
        }
      }
    }

    // Merge and deduplicate labs
    for (const places of labResults) {
      for (const place of places) {
        if (!resultsMap.has(place.place_id)) {
          const placeLat = place.geometry?.location?.lat;
          const placeLng = place.geometry?.location?.lng;
          
          if (placeLat && placeLng) {
            resultsMap.set(place.place_id, {
              id: place.place_id,
              name: place.name,
              address: place.vicinity || place.formatted_address || "Address not available",
              location: { lat: placeLat, lng: placeLng },
              rating: place.rating || 0,
              openNow: place.opening_hours?.open_now ?? null,
              distance: getDistanceInKm(lat, lng, placeLat, placeLng),
              type: determineType(place, "lab")
            });
          }
        }
      }
    }

    const places = Array.from(resultsMap.values()).sort((a, b) => a.distance - b.distance);

    return NextResponse.json({ places });

  } catch (error) {
    console.error("Nearby places error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
