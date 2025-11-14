"use client";
import React, { useState, useEffect, useRef } from "react";

const systemFields = [
  "Circle",
  "Project",
  "Site ID",
  "Site Name",
  "Site Address",
  "Latitude",
  "Longitude",
];

const fileHeaders = [
  "Circle",
  "Project",
  "Site ID",
  "Site Name",
  "Site Address",
  "Latitude",
  "Longitude",
];

const TriangleIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    className={`w-5 h-5 transition-transform duration-200 ${
      isOpen ? "rotate-180" : "rotate-0"
    }`}
    fill="currentColor"
    viewBox="0 0 20 20"
  >
    <path d="M5.25 7.5L10 12.25L14.75 7.5H5.25Z" />
  </svg>
);

const MapViewsStep: React.FC = () => {
  const [selectedHeaders, setSelectedHeaders] = useState<{
    [key: string]: string | null;
  }>({});
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (field: string, value: string) => {
    setSelectedHeaders((prev) => ({ ...prev, [field]: value }));
    setOpenDropdown(null);
  };

  const handleClear = (field: string) => {
    setSelectedHeaders((prev) => ({ ...prev, [field]: null }));
  };

  const toggleDropdown = (field: string) => {
    setOpenDropdown(openDropdown === field ? null : field);
  };

  return (
    <div className=" py-2 bg-white w-full" ref={dropdownRef}>
      {/* Title */}
      <h2 className="text-[20px] font-normal text-black mb-2">
        Your Selected File:{" "}
        <span className="font-normal">WIP Aug-25 Final.csv</span>
      </h2>

      {/* Info note */}
      <div className="bg-[#E9F2FF] border border-[#C8DDFC] rounded-md px-3 py-2 text-[16px] text-[#6C6C6C] flex items-start gap-2 mb-4">
        <span className="bg-[#1763D0] text-white text-[13px] rounded-full w-4 h-4 flex items-center justify-center mt-1">
          !
        </span>
        <span>
          The best match to each field on the selected file have been
          auto-selected.
        </span>
      </div>

      {/* Section Label */}
      <h3 className="text-[16px] text-black font-medium mb-2">Site Details</h3>

      {/* Table Header */}
      <div className="flex border-b gap-3 border-[#E3e3e3]  py-2 px-3 mb-3 text-[16px] text-black font-normal border rounded-md bg-[#F9FBFF]">
        <div className="w-[160px]">ONAQT Field</div>
        <div>IMPORTED File Headers</div>
      </div>

      {/* Rows */}
      <div className="overflow-x-auto px-3">
        {systemFields.map((field, index) => (
          <div key={index} className="flex flex-row items-center mb-4 gap-3">
            {/* Field Name */}
            <div className="w-[160px] text-[16px] font-normal text-black">
              {field}
            </div>

            {/* Column Mapping */}

            <div className="relative w-full sm:w-[220px]">
              <button
                type="button"
                onClick={() => toggleDropdown(field)}
                className="w-full border border-[#e3e3e3]  pl-2 pr-1 py-0.5 text-left text-[16px] bg-white flex justify-between items-center "
              >
                <span>{selectedHeaders[field] || "Select field"}</span>
                <span className="flex items-center gap-1 text-[#6C6C6C]">
                  {selectedHeaders[field] && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClear(field);
                      }}
                      className="text-[#FF3737] font-bold text-xs"
                    >
                      ✕
                    </button>
                  )}
                  <div className="ml-1 h-6 border-l border-[#e3e3e3]"></div>
                  <TriangleIcon isOpen={openDropdown === field} />
                </span>
              </button>

              {openDropdown === field && (
                <ul className="absolute z-10 mt-[4px] w-full bg-white border border-[#D0D0D0] rounded-md shadow-md max-h-40 overflow-y-auto">
                  {fileHeaders.map((header, idx) => (
                    <li
                      key={idx}
                      onClick={() => handleSelect(field, header)}
                      className="px-3 py-1 text-[16px] hover:bg-blue-100 cursor-pointer"
                    >
                      {header}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
      {/* Checkbox */}
      <label className="flex items-center gap-2 mt-5 text-sm text-[#8E8E8E] cursor-pointer">
        <input type="checkbox" className="w-3.5 h-3.5" />
        Save these selections for use during future imports.
      </label>
    </div>
  );
};

export default MapViewsStep;
