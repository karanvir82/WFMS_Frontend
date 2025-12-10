import {
  GoogleMap,
  Marker,
  Polyline,
  useLoadScript,
} from "@react-google-maps/api";
import React, { useEffect, useState } from "react";

interface GoogleMapComponentProps {
  coords: { lat: number; lng: number }[];
  zoom?: number;
  className?: string;
  onDistanceCalculated?: (distanceKm: number) => void;
}


const GoogleMapComponent = React.memo((props: GoogleMapComponentProps) => {
  const { coords, zoom = 14, className = "", onDistanceCalculated } = props;
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const [snappedCoords, setSnappedCoords] = useState<{ lat: number; lng: number }[]>([]);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDirections, setShowDirections] = useState(false);

 const fetchSnappedPoints = async () => {
  if (!coords || coords.length === 0) return;
  setLoadingSnap(true);
  setError(null);

  try {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const chunkArray = (arr: any[], size: number) => {
      const result = [];
      for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
      }
      return result;
    };

    const chunks = chunkArray(coords, 100);
    let allSnapped: any[] = [];

    for (const chunk of chunks) {
      const path = chunk.map(c => `${c.lat},${c.lng}`).join("|");
      const url = `https://roads.googleapis.com/v1/snapToRoads?path=${path}&interpolate=true&key=${apiKey}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch snapped points");

      const data = await res.json();
      if (!data.snappedPoints) continue;

      const snapped = data.snappedPoints.map((pt: any) => ({
        lat: pt.location.latitude,
        lng: pt.location.longitude,
      }));

      allSnapped = [...allSnapped, ...snapped];
    }

    setSnappedCoords(allSnapped);
  } catch (err: any) {
    setError(err.message || "Error fetching snapped points");
    setSnappedCoords([]);
  } finally {
    setLoadingSnap(false);
  }
};


  useEffect(() => {
    if (showDirections) {
      fetchSnappedPoints();
    } else {
      setSnappedCoords([]);
      setError(null);
      setLoadingSnap(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDirections, coords]);
  useEffect(() => {
    if (snappedCoords.length > 1 && onDistanceCalculated) {
      let totalKm = 0;

      for (let i = 0; i < snappedCoords.length - 1; i++) {
        totalKm += haversineDistance(snappedCoords[i], snappedCoords[i + 1]);
      }

      onDistanceCalculated(totalKm); 
    }
  }, [snappedCoords]);

  const haversineDistance = (coord1: any, coord2: any) => {
    const toRad = (x: number) => (x * Math.PI) / 180;
    const R = 6371; // Earth radius in km

    const dLat = toRad(coord2.lat - coord1.lat);
    const dLon = toRad(coord2.lng - coord1.lng);

    const lat1 = toRad(coord1.lat);
    const lat2 = toRad(coord2.lat);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // distance in KM
  };


  if (!isLoaded) return <div>Loading Map...</div>;
  if (!coords || coords.length === 0)
    return (
      <div
        className={`flex items-center justify-center w-full h-full bg-gray-100 rounded-md border border-gray-300 text-gray-500 text-lg font-medium ${className}`}
        style={{ minHeight: 180 }}
      >
        <svg
          className="w-6 h-6 mr-2 mb-2 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6 0a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        No geo tracking data available.
      </div>
    );

  const center = coords[Math.floor(coords.length / 2)];

  return (
    <div className={className} style={{ position: 'relative' }}>
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={center}
        zoom={zoom}
      >
        <Marker position={coords[0]} label="A" />
        <Marker position={coords[coords.length - 1]} label="B" />

        {showDirections && snappedCoords.length > 0 && (
          <Polyline
            path={snappedCoords}
            options={{
              strokeColor: "#4285F4",
              strokeOpacity: 0.8,
              strokeWeight: 4,
            }}
          />
        )}
      </GoogleMap>
      {!showDirections && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backdropFilter: 'blur(4px)',
            background: 'rgba(255,255,255,0.5)',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <button
            className="px-4 py-2 bg-[#4285F4] text-white rounded shadow font-semibold text-sm hover:bg-[#3367D6] transition"
            onClick={() => setShowDirections(true)}
          >
            Show Route on Map
          </button>
        </div>
      )}
      {showDirections && loadingSnap && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(255,255,255,0.7)',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span className="text-gray-700 font-medium">Snapping route to roads...</span>
        </div>
      )}
      {showDirections && error && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(255,255,255,0.7)',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span className="text-red-600 font-medium">Error: {error}</span>
        </div>
      )}
    </div>
  );

})

export default GoogleMapComponent;
