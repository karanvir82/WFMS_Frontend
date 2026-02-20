"use client";

import React from "react";

import GoogleMapComponent from "@/components/googleMap/GoogleMapComponent";
import type { TripMapSectionProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const TripMapSection: React.FC<TripMapSectionProps> = ({
  tripKm,
  totalHours,
  geoTrackingCoords,
  siteSegments,
  activeSiteId,
  onTripKmChange,
  onSiteDistanceChange,
}) => {
  return (
    <div className="w-[340px]  ">
      <div className="text-black font-medium text-[15.71px] flex justify-between -mt-7 mb-2">
        <div
          className="relative 
      after:content-['']
      after:absolute after:left-0 after:-bottom-0.5
      after:w-1/2 after:h-[1px]
      after:bg-[#F77E16]"
        >
          Trip Km : {tripKm.toFixed(2)}
        </div>

        <div className="text-[14px] font-normal">
          Total Hours : {totalHours || "0:00"} hrs
        </div>
      </div>

      <div className="mt-1">
        <GoogleMapComponent
          coords={geoTrackingCoords}
          siteSegments={siteSegments}
          activeSiteId={activeSiteId}
          zoom={14}
          onDistanceCalculated={(km) => onTripKmChange(km)}
          onSiteDistanceCalculated={(siteId, km) =>
            onSiteDistanceChange(siteId, km)
          }
          className="h-[220px] border border-[#E5EDF9]"
        />
      </div>
    </div>
  );
};

export default TripMapSection;
