"use client";
import React, { useState } from "react";
import { ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";

const PreviewStep = () => {
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="w-full bg-white mt-4 sm:mt-6">
      {/* Top Info Message */}
      <div className="bg-[#E9F2FF] border border-[#C8DDFC] rounded-md px-3 sm:px-4 py-1 sm:py-2 text-sm sm:text-base text-[#6C6C6C] flex items-start gap-2 sm:gap-3 mb-6 sm:mb-8 md:mb-10">
        <span className="bg-[#1763D0] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center mt-0.5 sm:mt-1 flex-shrink-0">
          !
        </span>
        <span className="text-sm sm:text-base">
          1 of 16 Journals in your file are ready to be imported.
        </span>
      </div>

      {/* Summary Rows */}
      <div className="space-y-2 sm:space-y-3">
        {/* Row 1 */}
        <div>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-3 sm:px-4 py-1 sm:py-2 bg-[#F9FBFF] border rounded-md gap-2 sm:gap-0">
            <div className="flex items-center gap-2 text-black text-sm sm:text-base md:text-[16px]">
              <span>Journals that are ready to be imported - 1</span>
            </div>
            <button
              onClick={() => toggleSection("journals")}
              className="text-[#1763D0] text-sm sm:text-base md:text-[16px] flex items-center gap-1 font-normal justify-start sm:justify-end"
            >
              View Details
              {openSection === "journals" ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
          </div>

          {openSection === "journals" && (
            <div className="bg-[#FAFAFA] px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-[13px] text-[#555] mt-2 border rounded-md">
              Journals ready for import will appear here.
            </div>
          )}
        </div>

        {/* Row 2 */}
        <div>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-3 sm:px-4 py-1 sm:py-2 bg-[#F9FBFF] border rounded-md gap-2 sm:gap-0">
            <div className="flex items-center gap-2 text-black text-sm sm:text-base md:text-[16px]">
              <AlertTriangle
                size={14}
                className="sm:w-4 sm:h-4 text-[#F8B400] flex-shrink-0"
              />
              <span>No. of Records skipped - 908</span>
            </div>
            <button
              onClick={() => toggleSection("records")}
              className="text-[#1763D0] text-sm sm:text-base md:text-[16px] flex items-center gap-1 font-normal justify-start sm:justify-end"
            >
              View Details
              {openSection === "records" ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
          </div>

          {openSection === "records" && (
            <div className="bg-[#FAFAFA] px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-[13px] text-[#555] mt-2 border rounded-md">
              Records skipped due to missing data or validation errors.
            </div>
          )}
        </div>

        {/* Row 3 */}
        <div>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-3 sm:px-4 py-1 sm:py-2 bg-[#F9FBFF] border rounded-md gap-2 sm:gap-0">
            <div className="flex items-center gap-2 text-black text-sm sm:text-base md:text-[16px]">
              <AlertTriangle
                size={14}
                className="sm:w-4 sm:h-4 text-[#F8B400] flex-shrink-0"
              />
              <span>Unmapped Fields</span>
            </div>
            <button
              onClick={() => toggleSection("unmapped")}
              className="text-[#1763D0] text-sm sm:text-base md:text-[16px] flex items-center gap-1 font-normal justify-start sm:justify-end"
            >
              View Details
              {openSection === "unmapped" ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
          </div>

          {openSection === "unmapped" && (
            <div className="bg-[#FAFAFA] px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-[13px] text-[#555] mt-2 border rounded-md">
              Some fields from your file could not be mapped to system fields.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewStep;
