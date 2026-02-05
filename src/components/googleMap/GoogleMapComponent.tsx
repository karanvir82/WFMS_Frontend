import {
  GoogleMap,
  Marker,
  useLoadScript,
  OverlayView,
  Polyline,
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

  const [loading, setLoading] = useState(false);
  const [showRoute, setShowRoute] = useState(false);
  const [roadPath, setRoadPath] = useState<google.maps.LatLng[]>([]);

 useEffect(() => {
  if (!showRoute) return;
  if (!isLoaded || !window.google) return;
  if (!coords || coords.length < 2) return;

  const removeNoise = (arr: { lat: number; lng: number }[]) =>
    arr.filter(
      (p, i, a) =>
        i === 0 ||
        Math.abs(p.lat - a[i - 1].lat) > 0.0001 ||
        Math.abs(p.lng - a[i - 1].lng) > 0.0001
    );

  // ✅ OVERLAPPING CHUNKS
  const chunkWithOverlap = (arr: any[], size: number) => {
    const out = [];
    for (let i = 0; i < arr.length - 1; i += size - 1) {
      out.push(arr.slice(i, i + size));
    }
    return out;
  };

  const buildRoute = async () => {
    setLoading(true);
    setRoadPath([]);

    const cleaned = removeNoise(coords);

    console.log("GPS points:", cleaned.length);

    const chunks = chunkWithOverlap(cleaned, 25);

    console.log("Chunks:", chunks.length);

    const service = new google.maps.DirectionsService();

    const fullPath: google.maps.LatLng[] = [];
    let totalMeters = 0;

    for (const segment of chunks) {
      await new Promise<void>((resolve) => {
        service.route(
          {
            origin: segment[0],
            destination: segment[segment.length - 1],
            waypoints: segment.slice(1, -1).map((p) => ({
              location: p,
              stopover: false,
            })),
            travelMode: google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === "OK" && result) {
              fullPath.push(...result.routes[0].overview_path);

              totalMeters += result.routes[0].legs.reduce(
                (sum, leg) => sum + (leg.distance?.value || 0),
                0
              );
            } else {
              console.warn("Segment failed:", status);
            }
            resolve();
          }
        );
      });

      // small delay prevents Google throttling
      await new Promise((r) => setTimeout(r, 120));
    }

    setRoadPath(fullPath);
    onDistanceCalculated?.(totalMeters / 1000);
    setLoading(false);
  };

  buildRoute();
}, [showRoute, coords, isLoaded]);

  if (!isLoaded) return <div>Loading map...</div>;

  if (!coords || coords.length === 0)
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-100 rounded-md border border-gray-300 text-gray-500">
        No geo tracking data available
      </div>
    );

  const center = coords[Math.floor(coords.length / 2)];

  return (
    <div className={className} style={{ position: "relative" }}>
      <GoogleMap center={center} zoom={zoom} mapContainerClassName="w-full h-full">
        {/* Start Marker */}
        <Marker position={coords[0]} label="A" />
        <OverlayView position={coords[0]} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
          <div style={overlayStyle}>
            <strong>A</strong>
            <div>lat:{coords[0].lat.toFixed(6)}</div>
            <div>lng:{coords[0].lng.toFixed(6)}</div>
          </div>
        </OverlayView>

        {/* End Marker */}
        <Marker position={coords[coords.length - 1]} label="B" />
        <OverlayView position={coords[coords.length - 1]} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
          <div style={overlayStyle}>
            <strong>B</strong>
            <div>lat:{coords[coords.length - 1].lat.toFixed(6)}</div>
            <div>lng:{coords[coords.length - 1].lng.toFixed(6)}</div>
          </div>
        </OverlayView>

        {/* ROAD-SNAPPED POLYLINE */}
        {roadPath.length > 0 && (
          <Polyline
            path={roadPath}
            options={{
              strokeColor: "#4285F4",
              strokeOpacity: 0.9,
              strokeWeight: 5,
            }}
          />
        )}
      </GoogleMap>

      {!showRoute && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-10">
          <button
            className="px-4 py-2 bg-[#4285F4] text-white rounded shadow font-semibold hover:bg-[#3367D6]"
            onClick={() => setShowRoute(true)}
          >
            Show Route on Map
          </button>
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-20">
          <span className="font-medium text-gray-700">Calculating route...</span>
        </div>
      )}
    </div>
  );
});

const overlayStyle: React.CSSProperties = {
  background: "white",
  padding: "2px 6px",
  borderRadius: "4px",
  fontSize: "10px",
  lineHeight: "1.2",
  boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
  transform: "translate(-50%, -180%)",
  whiteSpace: "nowrap",
  width: "max-content",
};

export default GoogleMapComponent;