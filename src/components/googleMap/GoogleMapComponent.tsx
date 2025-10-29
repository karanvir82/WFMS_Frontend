import {
  GoogleMap,
  Marker,
  Polyline,
  useLoadScript,
} from "@react-google-maps/api";

interface GoogleMapComponentProps {
  coords: { lat: number; lng: number }[];
  zoom?: number;
  className?: string;
}

export default function GoogleMapComponent({
  coords,
  zoom = 14,
  className = "",
}: GoogleMapComponentProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  if (!isLoaded) return <div>Loading Map...</div>;
  if (!coords || coords.length === 0)
    return <div className={className}>No geo tracking data available.</div>;

  const center = coords[Math.floor(coords.length / 2)];

  return (
    <div className={className}>
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={center}
        zoom={zoom}
      >
        {/* Start Marker */}
        <Marker position={coords[0]} label="A" />

        {/* End Marker */}
        <Marker position={coords[coords.length - 1]} label="B" />

        {/* Polyline showing path */}
        <Polyline
          path={coords}
          options={{
            strokeColor: "#4285F4",
            strokeOpacity: 0.8,
            strokeWeight: 4,
          }}
        />
      </GoogleMap>
    </div>
  );
}
