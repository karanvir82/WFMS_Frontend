"use client";

import React from "react";
import { MapPin } from "lucide-react";

import { formatTime } from "@/utils/helper";
import type { SitesVisitListProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const SitesVisitList: React.FC<SitesVisitListProps> = ({
  workSites,
  siteDistances,
  onSelectVisit,
  onViewMap,
}) => {
  return (
    <div className="flex-1 mt-1">
      {workSites.length === 0 ? (
        <div className="py-10 text-center text-blue-light-8 opacity-60 text-sm border border-[#E5EDF9] rounded-lg mx-2">
          No sites visited today
        </div>
      ) : (
        workSites.map((visit, index) => (
          <div
            key={visit.id}
            onClick={() => onSelectVisit(visit)}
            className="mb-3 py-3 hover:bg-[#F5F5F5] bg-white shadow-[0px_4px_4px_0px_#5A5A5A40] px-2 mx-1 rounded-[8px] cursor-pointer transition-all duration-200 border border-[#E5EDF9]"
          >
            <div className="flex items-center gap-3 mb-1">
              <span className=" text-black px-2 py-1 border bg-white rounded-full text-xs font-medium w-6 h-6 flex items-center justify-center">
                {index + 1}
              </span>
              <span className="text-[#F77E16] font-medium text-[15.71px]">
                {visit?.site?.site_id}
              </span>
            </div>

            <div className="flex items-center mb-3 gap-2 ml-9 mt-1">
              <span className=" text-gray-500 text-sm">
                Distance:{" "}
                {visit.site?.id != null && siteDistances[visit.site.id]
                  ? `${siteDistances[visit.site.id].toFixed(2)} km`
                  : "--"}
              </span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewMap(visit);
                }}
                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                title="View site route on map"
              >
                <MapPin size={14} />
                Map
              </button>
            </div>

            <div className="flex justify-between text-[13.75px] text-black">
              <div className="ml-9">
                <div className=" text-[13.75px] font-normal">Project</div>
                <div className="font-light text-[13.75px]">
                  {visit?.project?.name || ""}
                </div>
              </div>

              <div>
                <div className=" text-[13.75px] font-normal">Visit No</div>
                <div className="font-light text-[13.75px]">
                  {visit?.visit_number}
                </div>
              </div>

              <div>
                <div className=" text-[13.75px] font-normal">Start Time</div>
                <div className="font-light text-[13.75px]">
                  {formatTime(visit?.start_time || "")}
                </div>
              </div>
              <div>
                <div className=" text-[13.75px] font-normal">End Time</div>
                <div className="font-light text-[13.75px]">
                  {formatTime(visit?.end_time || "")}
                </div>
              </div>

              <div>
                <div className=" text-[13.75px] font-normal whitespace-nowrap">
                  Lat.
                </div>
                <div className="font-light text-[13.75px] whitespace-nowrap">
                  {visit?.site?.latitude}
                </div>
              </div>
              <div>
                <div className=" text-[13.75px] font-normal whitespace-nowrap">
                  Lat. Actual
                </div>
                <div className="font-light text-[13.75px] whitespace-nowrap">
                  {visit?.emp_marked_latitude}
                </div>
              </div>
              <div className="">
                <div className=" text-[13.75px] font-normal whitespace-nowrap">
                  Long.
                </div>
                <div className="font-light text-[13.75px] whitespace-nowrap">
                  {visit?.site?.longitude}
                </div>
              </div>
              <div className="mr-2">
                <div className=" text-[13.75px] font-normal whitespace-nowrap">
                  Long. Actual
                </div>
                <div className="font-light text-[13.75px] whitespace-nowrap">
                  {visit?.emp_marked_longitude}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default SitesVisitList;
