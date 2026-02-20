"use client";

import { useEffect, useState } from "react";

import { haversineDistanceKm } from "@/features/attendance/details/utils/AttendanceDetailHelper";

export const useAttendanceSiteSelection = (
  workSites: any[],
  siteSegments: Array<{
    siteId: number;
    siteName: string;
    start: { lat: number; lng: number };
    end: { lat: number; lng: number };
  }>
) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);
  const [activeSiteId, setActiveSiteId] = useState<number | null>(null);
  const [tripKm, setTripKm] = useState(0);
  const [siteDistances, setSiteDistances] = useState<Record<number, number>>({});

  useEffect(() => {
    if (workSites && workSites.length > 0 && !selectedId) {
      setSelectedId(workSites[0].id);
    }
  }, [workSites, selectedId]);

  useEffect(() => {
    if (workSites && workSites.length > 0 && !selectedSiteId) {
      setSelectedSiteId(workSites[0].site?.id ?? null);
    }
  }, [workSites, selectedSiteId]);

  useEffect(() => {
    if (workSites.length > 0 && !activeSiteId) {
      setActiveSiteId(workSites[0].site?.id ?? null);
    }
  }, [workSites, activeSiteId]);

  useEffect(() => {
    if (siteSegments.length === 0) return;

    setSiteDistances((prev) => {
      const next = { ...prev };
      siteSegments.forEach((seg) => {
        if (typeof next[seg.siteId] !== "number") {
          next[seg.siteId] = haversineDistanceKm(seg.start, seg.end);
        }
      });
      return next;
    });
  }, [siteSegments]);

  const handleSelectVisit = (visit: any) => {
    setSelectedId(visit.id);
    setSelectedSiteId(visit.site?.id ?? null);
    setActiveSiteId(null);
    setTimeout(() => {
      setActiveSiteId(visit.site?.id ?? null);
    }, 0);
  };

  const handleViewMap = (visit: any) => {
    setActiveSiteId(null);
    setTimeout(() => {
      setActiveSiteId(visit.site?.id ?? null);
    }, 0);
  };

  return {
    selectedId,
    selectedSiteId,
    activeSiteId,
    tripKm,
    siteDistances,
    setTripKm,
    setSiteDistances,
    setActiveSiteId,
    handleSelectVisit,
    handleViewMap,
  };
};
