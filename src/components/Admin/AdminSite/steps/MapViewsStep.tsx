"use client";
import { MapViewsStepProps } from "@/types/site";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { toast } from "sonner";

const labelMap: Record<string, string> = {
  site_id: "Site ID",
  site_name: "Site Name",
  address: "Site Address",
  circle_code: "Circle",
  project_name: "Project",
  latitude: "Latitude",
  longitude: "Longitude",
};

const reverseLabelMap = Object.fromEntries(
  Object.entries(labelMap).map(([k, v]) => [v, k])
);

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

const MapViewsStep = forwardRef<any, MapViewsStepProps>(
  ({ apiData, selectedFile, onMappingsReady }, ref) => {
const router = useRouter();
if (!apiData) {
  toast.error("Something went wrong. Please upload the file again.");
  router.replace("/admin/site/SiteUploadWizard?step=1");
  return null; 
}


const { required_columns, file_columns, mapped_columns } = apiData;


  const [selectedHeaders, setSelectedHeaders] = useState<Record<string, string | null>>({});
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const systemFields = Object.keys(mapped_columns).map((apiKey) => labelMap[apiKey]);

  // ⭐ Auto-fill from mapped_columns when component loads
  useEffect(() => {
    const auto: Record<string, string | null> = {};

    Object.keys(mapped_columns).forEach((apiKey) => {
      const label = labelMap[apiKey];
      auto[label] = mapped_columns[apiKey] || null;
    });

    setSelectedHeaders(auto);
  }, [apiData]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle selecting a dropdown value
  const handleSelect = (field: string, value: string) => {
    setSelectedHeaders((prev) => {
      const updated = { ...prev, [field]: value };

      const finalMapped: Record<string, string> = {};

Object.keys(labelMap).forEach((apiKey) => {
  const label = labelMap[apiKey];
  const selected = selectedHeaders[label];

  finalMapped[apiKey] = selected || ""; 
});


      onMappingsReady(finalMapped);
      return updated;
    });

    setOpenDropdown(null);
  };

  // Clear selected mapping
  const handleClear = (field: string) => {
    setSelectedHeaders((prev) => ({ ...prev, [field]: null }));
  };

  const toggleDropdown = (field: string) => {
    setOpenDropdown(openDropdown === field ? null : field);
  };

  /**
   * ⭐ VALIDATION FUNCTION — parent calls this before Next Step
   */
  useImperativeHandle(ref, () => ({
    validate: () => {
      const missing: string[] = [];

      required_columns.forEach((apiKey) => {
        const label = labelMap[apiKey];
        if (!selectedHeaders[label]) {
          missing.push(label);
        }
      });

      return missing; 
    },
   getMappedColumns: () => {
  const output: Record<string, string> = {};

  Object.keys(labelMap).forEach((apiKey) => {
    const label = labelMap[apiKey];
    const chosen = selectedHeaders[label];

    output[apiKey] = chosen || ""; 
  });

  return output;
}

  }));

  return (
    <div className="py-2 bg-white w-full" ref={dropdownRef}>
      {/* Title */}
      <h2 className="text-[20px] font-normal text-black mb-2">
  Your Selected File:{" "}
  <span className="font-normal text-[#1763D0]">
    {selectedFile?.name || "No file selected"}
  </span>
</h2>


      {/* Info Note */}
      <div className="bg-[#E9F2FF] border border-[#C8DDFC] rounded-md px-3 py-2 text-[16px] text-[#6C6C6C] flex items-start gap-2 mb-4">
        <span className="bg-[#1763D0] text-white text-[13px] rounded-full w-4 h-4 flex items-center justify-center mt-1">
          !
        </span>
        <span>The best match to each field has been auto-selected.</span>
      </div>

      {/* Section Title */}
      <h3 className="text-[16px] text-black font-medium mb-2">Site Details</h3>

      {/* Table Header */}
      <div className="flex border-b gap-3 border-[#E3e3e3] py-2 px-3 mb-3 text-[16px] text-black font-normal border rounded-md bg-[#F9FBFF]">
        <div className="w-[160px]">ONAQT Field</div>
        <div>IMPORTED File Headers</div>
      </div>

      {/* Rows */}
      <div className="overflow-x-auto px-3">
        {systemFields.map((field, idx) => {
          // find API key from UI label
          const apiKey = reverseLabelMap[field];
          const isRequired = required_columns.includes(apiKey);

          return (
            <div key={idx} className="flex flex-row items-center mb-4 gap-3">
              {/* Field Name */}
              <div className="w-[160px] text-[16px] font-normal text-black">
                {field} {isRequired && <span className="text-red-500">*</span>}
              </div>

              {/* Dropdown */}
              <div className="relative w-full sm:w-[220px]">
                <button
                  type="button"
                  onClick={() => toggleDropdown(field)}
                  className="w-full border border-[#e3e3e3] pl-2 pr-1 py-0.5 text-left text-[16px] bg-white flex justify-between items-center"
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
                    <div className="ml-1 h-6 border-l border-[#e3e3e3]" />
                    <TriangleIcon isOpen={openDropdown === field} />
                  </span>
                </button>

                {/* Dropdown List */}
                {openDropdown === field && (
                  <ul className="absolute z-10 mt-[4px] w-full bg-white border border-[#D0D0D0] rounded-md shadow-md max-h-40 overflow-y-auto">
                    {file_columns.map((col, i) => (
                      <li
                        key={i}
                        onClick={() => handleSelect(field, col)}
                        className="px-3 py-1 text-[16px] hover:bg-blue-100 cursor-pointer"
                      >
                        {col}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
});

export default MapViewsStep;
