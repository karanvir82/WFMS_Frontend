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
}

const GoogleMapComponent = React.memo((props: GoogleMapComponentProps) => {
  const { coords, zoom = 14, className = "" } = props;
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const [snappedCoords, setSnappedCoords] = useState<{ lat: number; lng: number }[]>([]);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSnappedPoints = async () => {
      if (!coords || coords.length === 0) return;
      setLoadingSnap(true);
      setError(null);
      try {
        // Format path for Roads API
        const path = coords.map(c => `${c.lat},${c.lng}`).join("|");
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
        const url = `https://roads.googleapis.com/v1/snapToRoads?path=${path}&interpolate=true&key=${apiKey}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch snapped points");
        const data = await res.json();
        if (!data.snappedPoints) throw new Error("No snapped points returned");
        // Convert snapped points to lat/lng array
        const snapped = data.snappedPoints.map((pt: any) => ({
          lat: pt.location.latitude,
          lng: pt.location.longitude,
        }));
        setSnappedCoords(snapped);
      } catch (err: any) {
        setError(err.message || "Error fetching snapped points");
        setSnappedCoords([]);
      } finally {
        setLoadingSnap(false);
      }
    };
    fetchSnappedPoints();
  }, [coords]);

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
  if (loadingSnap) return <div>Snapping route to roads...</div>;
  if (error) return <div>Error: {error}</div>;

  const center = coords[Math.floor(coords.length / 2)];

  return (
    <div className={className}>
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={center}
        zoom={zoom}
      >
        <Marker position={coords[0]} label="A" />
        <Marker position={coords[coords.length - 1]} label="B" />

        {snappedCoords.length > 0 && (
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
    </div>
  );
})

export default GoogleMapComponent;
