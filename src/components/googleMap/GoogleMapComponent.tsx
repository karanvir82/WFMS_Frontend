import {
  GoogleMap,
  Marker,
  DirectionsRenderer,
  useLoadScript,
  InfoWindow,
  OverlayView,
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

  const [directions, setDirections] =
    useState<google.maps.DirectionsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showRoute, setShowRoute] = useState(false);

  useEffect(() => {
    if (!showRoute || coords.length < 2) return;

    const fetchDirections = async () => {
      setLoading(true);

      const service = new google.maps.DirectionsService();

      service.route(
        {
          origin: coords[0],
          destination: coords[coords.length - 1],
          waypoints: coords.slice(1, -1).map((p) => ({
            location: p,
            stopover: false,
          })),
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            setDirections(result);

            // 🔹 Calculate distance
            const totalMeters = result.routes[0].legs.reduce(
              (sum, leg) => sum + (leg.distance?.value || 0),
              0
            );
            onDistanceCalculated?.(totalMeters / 1000);
          }

          setLoading(false);
        }
      );
    };

    fetchDirections();
  }, [showRoute, coords]);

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
      <GoogleMap
        center={center}
        zoom={zoom}
        mapContainerClassName="w-full h-full"
      >
        <Marker position={coords[0]} label="A" />

        <OverlayView
          position={coords[0]}
          mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
        >
          <div
            style={{
              background: "white",
              padding: "2px 6px",
              borderRadius: "4px",
              fontSize: "10px",
              lineHeight: "1.2",
              boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
              transform: "translate(-50%, -180%)",
              whiteSpace: "nowrap",
              width: "max-content",
            }}
          >
            <div>
              <strong>A</strong>
            </div>
            <div>lat:{coords[0].lat.toFixed(6)}</div>
            <div>lng:{coords[0].lng.toFixed(6)}</div>
          </div>
        </OverlayView>

        <Marker position={coords[coords.length - 1]} label="B" />

        <OverlayView
          position={coords[coords.length - 1]}
          mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
        >
          <div
            style={{
              background: "white",
              padding: "2px 6px",
              borderRadius: "4px",
              fontSize: "10px",
              lineHeight: "1.2",
              boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
              transform: "translate(-50%, -180%)",
              whiteSpace: "nowrap",
              width: "max-content",
            }}
          >
            <div>
              <strong>B</strong>
            </div>
            <div>lat:{coords[coords.length - 1].lat.toFixed(6)}</div>
            <div>lng:{coords[coords.length - 1].lng.toFixed(6)}</div>
          </div>
        </OverlayView>

        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: "#4285F4",
                strokeOpacity: 0.85,
                strokeWeight: 5,
              },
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
          <span className="font-medium text-gray-700">
            Calculating route...
          </span>
        </div>
      )}
    </div>
  );
});

export default GoogleMapComponent;
