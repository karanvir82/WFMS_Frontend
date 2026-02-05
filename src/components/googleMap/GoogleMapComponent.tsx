import {
  GoogleMap,
  Marker,
  useLoadScript,
  OverlayView,
  Polyline,
} from "@react-google-maps/api";
import React, { useEffect, useState } from "react";
import MapInfoCard from "./MapInfoCard";

interface SiteSegment {
  siteId: number;
  siteName: string;
  start: { lat: number; lng: number };
  end: { lat: number; lng: number };
  path: google.maps.LatLng[];
  distanceKm: number;
}

interface GoogleMapComponentProps {
  coords: { lat: number; lng: number }[];
  siteSegments: Omit<SiteSegment, "path" | "distanceKm">[];
  activeSiteId?: number | null;
  zoom?: number;
  className?: string;
  onDistanceCalculated?: (distanceKm: number) => void;
  onSiteDistanceCalculated?: (siteId: number, km: number) => void;
}


const GoogleMapComponent = React.memo((props: GoogleMapComponentProps) => {
  const {
    coords,
    siteSegments,
    activeSiteId,
    zoom = 14,
    className = "",
    onDistanceCalculated,
    onSiteDistanceCalculated,
  } = props;


  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });
  const mapRef = React.useRef<google.maps.Map | null>(null);
  const [openInfo, setOpenInfo] = useState<{
    type: "start" | "end" | "site";
    siteId?: number;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [showRoute, setShowRoute] = useState(false);
  const [roadPath, setRoadPath] = useState<google.maps.LatLng[]>([]);
  const [activeSitePath, setActiveSitePath] = useState<google.maps.LatLng[]>([]);
  const [locationCache, setLocationCache] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!mapRef.current) return;
    if (siteSegments.length !== 1) return;
    if (!window.google) return;

    const site = siteSegments[0];
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(site.start);
    bounds.extend(site.end);
    mapRef.current.fitBounds(bounds);
  }, [siteSegments]);


  const buildRoute = async () => {
    setLoading(true);
    setRoadPath([]);

    const removeNoise = (arr: { lat: number; lng: number }[]) =>
      arr.filter(
        (p, i, a) =>
          i === 0 ||
          Math.abs(p.lat - a[i - 1].lat) > 0.0001 ||
          Math.abs(p.lng - a[i - 1].lng) > 0.0001
      );

    const chunkWithOverlap = (arr: any[], size: number) => {
      const out = [];
      for (let i = 0; i < arr.length - 1; i += size - 1) {
        out.push(arr.slice(i, i + size));
      }
      return out;
    };

    const cleaned = removeNoise(coords);
    const chunks = chunkWithOverlap(cleaned, 25);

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
            }
            resolve();
          }
        );
      });

      await new Promise((r) => setTimeout(r, 120));
    }

    setRoadPath(fullPath);
    onDistanceCalculated?.(totalMeters / 1000);
    setLoading(false);
  };

  const hasBuiltRoutes = React.useRef(false);

  useEffect(() => {
    if (!showRoute) return;
    if (!isLoaded || !window.google) return;
    if (!coords || coords.length < 2) return;
    if (hasBuiltRoutes.current) return;

    hasBuiltRoutes.current = true;

    const buildAllRoutes = async () => {
      await buildRoute();
    };

    buildAllRoutes();
  }, [showRoute, isLoaded]);

  useEffect(() => {
    if (!activeSiteId || !showRoute) return;
    if (!isLoaded || !window.google) return;

    buildActiveSiteRoute(activeSiteId);
  }, [activeSiteId, showRoute, isLoaded]);

  const reverseGeocode = async (coords: { lat: number; lng: number }) => {
    if (!window.google) return "";

    const geocoder = new google.maps.Geocoder();
    const results = await geocoder.geocode({ location: coords });
    if (results.results.length > 0) {
      return results.results[0].formatted_address;
    }
    return "";
  };

  useEffect(() => {
    if (!openInfo) return;
    if (!isLoaded || !window.google) return;

    const resolveLocation = async () => {
      if (openInfo.type === "start") {
        const key = "start";
        if (locationCache[key]) return;
        const text = await reverseGeocode(coords[0]);
        setLocationCache((prev) => ({ ...prev, [key]: text }));
      }

      if (openInfo.type === "end") {
        const key = "end";
        if (locationCache[key]) return;
        const text = await reverseGeocode(coords[coords.length - 1]);
        setLocationCache((prev) => ({ ...prev, [key]: text }));
      }

      if (openInfo.type === "site" && openInfo.siteId) {
        const key = `site-${openInfo.siteId}`;
        if (locationCache[key]) return;
        const site = siteSegments.find((s) => s.siteId === openInfo.siteId);
        if (!site) return;
        const text = await reverseGeocode(site.end);
        setLocationCache((prev) => ({ ...prev, [key]: text }));
      }
    };

    resolveLocation();
  }, [openInfo, isLoaded, coords, siteSegments, locationCache]);


  const buildActiveSiteRoute = async (siteId: number) => {
    const site = siteSegments.find((s) => s.siteId === siteId);
    if (!site) return;

    const service = new google.maps.DirectionsService();

    setLoading(true);

    service.route(
      {
        origin: site.start,
        destination: site.end,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === "OK" && result) {
          const path = result.routes[0].overview_path ?? [];

          if (path.length > 0) {
            setActiveSitePath(path);

            if (mapRef.current) {
              const bounds = new google.maps.LatLngBounds();
              path.forEach((p) => bounds.extend(p));
              mapRef.current.fitBounds(bounds);
            }
          } else if (mapRef.current) {
            const bounds = new google.maps.LatLngBounds();
            bounds.extend(site.start);
            bounds.extend(site.end);
            mapRef.current.fitBounds(bounds);
          }

          setActiveSitePath(path);

          const meters = result.routes[0].legs.reduce(
            (sum, leg) => sum + (leg.distance?.value || 0),
            0
          );

          onSiteDistanceCalculated?.(siteId, meters / 1000);

          if (mapRef.current) {
            const bounds = new google.maps.LatLngBounds();
            path.forEach((p) => bounds.extend(p));
            mapRef.current.fitBounds(bounds);
          }
        } else {
          console.warn("Active site route failed", status);
        }
        setLoading(false);
      }
    );
  };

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
        onLoad={(map) => {
          mapRef.current = map;
        }}
      >
        <Marker
          position={coords[0]}
          label={{ text: "Start", fontSize: "10px", fontWeight: "bold" }}
          onClick={() => setOpenInfo({ type: "start" })}
        />

        {openInfo?.type === "start" && (
          <OverlayView
            position={coords[0]}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
          >
            <MapInfoCard
              title="Sign In Location"
              subtitle="Employee check-in point"
              time="09:30 AM"
              timeLabel="Start time"
              locationText={locationCache.start}
              locationLabel="Location"
              onClose={() => setOpenInfo(null)}
            />
          </OverlayView>
        )}


        <Marker
          position={coords[coords.length - 1]}
          label={{ text: "End", fontSize: "10px", fontWeight: "bold" }}
          onClick={() => setOpenInfo({ type: "end" })}
        />

        {openInfo?.type === "end" && (
          <OverlayView
            position={coords[coords.length - 1]}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
          >
            <MapInfoCard
              title="Sign Out Location"
              subtitle="Employee check-out point"
              time="06:15 PM"
              timeLabel="End time"
              locationText={locationCache.end}
              locationLabel="Location"
              onClose={() => setOpenInfo(null)}
            />
          </OverlayView>
        )}

        {siteSegments.map((site) => (
          <React.Fragment key={site.siteId}>
            <Marker
              position={site.end}
              icon={{
                url: "https://maps.google.com/mapfiles/ms/icons/orange-dot.png",
                scaledSize: new google.maps.Size(32, 32),
              }}
              onClick={() => {
                setOpenInfo({ type: "site", siteId: site.siteId });
                setShowRoute(true);
              }}
            />

            {openInfo?.type === "site" &&
              openInfo.siteId === site.siteId && (
                <OverlayView
                  position={site.end}
                  mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                >
                  <MapInfoCard
                    title={site.siteName}
                    subtitle="Work site location"
                    time="10:45 AM"
                    timeLabel="Start time"
                    locationText={locationCache[`site-${site.siteId}`]}
                    locationLabel="Location"
                    onClose={() => setOpenInfo(null)}
                  />
                </OverlayView>
              )}
          </React.Fragment>
        ))}


        {roadPath.length > 0 && (
          <Polyline
            path={roadPath}
            options={{
              strokeColor: "#4285F4",
              strokeOpacity: 0.8,
              strokeWeight: 5,
            }}
          />
        )}

        {activeSitePath.length > 0 && (
          <Polyline
            path={activeSitePath}
            options={{
              strokeColor: "#F77E16",
              strokeOpacity: 1,
              strokeWeight: 6,
              zIndex: 10,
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


export default GoogleMapComponent;