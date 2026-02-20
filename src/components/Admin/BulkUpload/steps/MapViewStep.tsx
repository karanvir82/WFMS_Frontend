"use client";
import { BulkUploadConfig } from "@/components/shared/bulk-upload/types/config/BulkUpload";
import React, { useState, useRef, useEffect } from "react";

interface MapViewsStepProps {
  selectedFile: File | null;
  config: BulkUploadConfig;
  fileHeaders: string[]; // <--- NEW PROP
}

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

const MapViewsStep: React.FC<MapViewsStepProps> = ({ selectedFile, config, fileHeaders }) => {
  const [selectedHeaders, setSelectedHeaders] = useState<Record<string, string | null>>({});
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 1. Auto-map logic: Matches Config Fields vs The Headers passed in via props
  useEffect(() => {
    const initialMapping: Record<string, string> = {};
    
    if (fileHeaders.length > 0) {
      config.mapView.fields.forEach((field) => {
        const match = fileHeaders.find(
          (header) => 
            header.toLowerCase() === field.key.toLowerCase() || 
            header.toLowerCase().replace(/_/g, ' ') === field.label.toLowerCase()
        );
        
        if (match) {
          initialMapping[field.key] = match;
        }
      });
      setSelectedHeaders(initialMapping);
    }
  }, [config.mapView.fields, fileHeaders]); 

  const handleSelect = (fieldKey: string, value: string) => {
    setSelectedHeaders((prev) => ({ ...prev, [fieldKey]: value }));
    setOpenDropdown(null);
  };

  const handleClear = (fieldKey: string) => {
    setSelectedHeaders((prev) => ({ ...prev, [fieldKey]: null }));
  };

  const toggleDropdown = (fieldKey: string) => {
    setOpenDropdown(openDropdown === fieldKey ? null : fieldKey);
  };

  return (
    <div className="py-2 bg-white w-full" ref={dropdownRef}>
      <h2 className="text-2xl font-medium text-black mb-4">
        Your Selected File:{" "}
        <span>{selectedFile?.name || "No file selected"}</span>
      </h2>

      <div className="bg-[#E9F2FF] border border-[#C8DDFC] rounded-md px-3 py-2 text-[16px] text-[#6C6C6C] flex items-start gap-2 mb-4">
        <span className="bg-[#1763D0] text-white text-[13px] rounded-full w-4 h-4 flex items-center justify-center mt-1">
          !
        </span>
        <span>The best match to each field has been auto-selected.</span>
      </div>

      <h3 className="text-[16px] text-black font-medium mb-2">
        {config.mapView.sectionTitle}
      </h3>

      <div className="flex border-b gap-3 border-[#E3e3e3] py-2 px-3 mb-3 text-[16px] text-black font-normal border rounded-md bg-[#F9FBFF]">
        <div className="w-[160px]">ONAQT Field</div>
        <div>IMPORTED File Headers</div>
      </div>

      <div className="overflow-x-auto px-3">
        {config.mapView.fields.map((field) => (
          <div key={field.key} className="flex flex-row items-center mb-4 gap-3">
            <div className="w-[160px] text-[16px] font-normal text-black">
              {field.label}{" "}
              {field.required && <span className="text-red-500">*</span>}
            </div>

            <div className="relative w-full sm:w-[220px]">
              <button
                type="button"
                onClick={() => toggleDropdown(field.key)}
                className={`w-full border pl-2 pr-1 py-0.5 text-left text-[16px] bg-white flex justify-between items-center ${
                    field.required && !selectedHeaders[field.key] 
                    ? "border-red-300 bg-red-50" 
                    : "border-[#e3e3e3]"
                }`}
              >
                <span className={!selectedHeaders[field.key] ? "text-gray-400" : ""}>
                    {selectedHeaders[field.key] || "Select field"}
                </span>
                <span className="flex items-center gap-1 text-[#6C6C6C]">
                  {selectedHeaders[field.key] && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClear(field.key);
                      }}
                      className="text-[#FF3737] font-bold text-xs"
                    >
                      ✕
                    </button>
                  )}
                  <div className="ml-1 h-6 border-l border-[#e3e3e3]" />
                  <TriangleIcon isOpen={openDropdown === field.key} />
                </span>
              </button>

              {openDropdown === field.key && (
                <ul className="absolute z-10 mt-[4px] w-full bg-white border border-[#D0D0D0] rounded-md shadow-md max-h-40 overflow-y-auto">
                  {/* Iterate over the props passed from parent */}
                  {fileHeaders.map((col: string, i: number) => (
                    <li
                      key={i}
                      onClick={() => handleSelect(field.key, col)}
                      className="px-3 py-1 text-[16px] hover:bg-blue-100 cursor-pointer"
                    >
                      {col}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MapViewsStep;