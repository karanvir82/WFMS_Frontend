"use client";
import { MapViewsStepProps } from "@/types/POBulkUpload";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { toast } from "sonner";
const poLabelMap: Record<string, string> = {
  po_number: "PO Number",
  company_name: "Company Name",
  gst_number: "GST Number",
  project_name: "Project Name",
  circle_code: "Circle Code",
  po_date: "PO Date",
  quantity: "Quantity",
  valid_from: "Valid From",
  valid_to: "Valid To",
  location: "Location",
  type_name: "Type Name",
  activity_name: "Activity Name",
  amount: "Amount",
};

const reversePoLabelMap = Object.fromEntries(
  Object.entries(poLabelMap).map(([k, v]) => [v, k])
);

const reverseLabelMap = Object.fromEntries(
  Object.entries(poLabelMap).map(([k, v]) => [v, k])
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
  router.replace("/admin/po/POUploadWizard?step=1");
  return null; 
}



const { required_columns = [], file_columns = [], mapped_columns = {} } = apiData;


  const [selectedHeaders, setSelectedHeaders] = useState<Record<string, string | null>>({});
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // OnAct fields to show (left side)
  const systemFields = Object.keys(poLabelMap).map((apiKey) => poLabelMap[apiKey]);

  // ⭐ Auto-fill from mapped_columns when component loads
  useEffect(() => {
    const auto: Record<string, string | null> = {};

    Object.keys(poLabelMap).forEach((apiKey) => {
      const label = poLabelMap[apiKey];
      // mapped_columns maps file column to OnAct field key
      // Find the file column mapped to this OnAct field
      const mappedCol = Object.entries(mapped_columns).find(([fileCol, onActKey]) => onActKey === apiKey);
      auto[label] = mappedCol ? mappedCol[0] : "";
    });

    setSelectedHeaders(auto);
  }, [apiData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (field: string, value: string) => {
    setSelectedHeaders((prev) => {
      const updated = { ...prev, [field]: value };

      const finalMapped: Record<string, string> = {};


Object.keys(poLabelMap).forEach((apiKey) => {
  const label = poLabelMap[apiKey];
  const selected = selectedHeaders[label];
  finalMapped[apiKey] = selected || "";
});


      onMappingsReady(finalMapped);
      return updated;
    });

    setOpenDropdown(null);
  };

  const handleClear = (field: string) => {
    setSelectedHeaders((prev) => ({ ...prev, [field]: null }));
  };

  const toggleDropdown = (field: string) => {
    setOpenDropdown(openDropdown === field ? null : field);
  };


  useImperativeHandle(ref, () => ({
    validate: () => {
      const missing: string[] = [];

      required_columns.forEach((apiKey) => {
        const label = poLabelMap[apiKey];
        if (!selectedHeaders[label]) {
          missing.push(label);
        }
      });

      return missing; 
    },
   getMappedColumns: () => {
  const output: Record<string, string> = {};

  Object.keys(poLabelMap).forEach((apiKey) => {
    const label = poLabelMap[apiKey];
    const chosen = selectedHeaders[label];
    output[apiKey] = chosen || "";
  });

  return output;
}

  }));

  return (
    <div className="py-2 bg-white w-full" ref={dropdownRef}>
      <h2 className="text-2xl font-medium text-black mb-4">
          Your Selected File:{" "}
          <span >
    {selectedFile?.name || "No file selected"}
  </span>
</h2>


      <div className="bg-[#E9F2FF] border border-[#C8DDFC] rounded-md px-3 py-2 text-[16px] text-[#6C6C6C] flex items-start gap-2 mb-4">
        <span className="bg-[#1763D0] text-white text-[13px] rounded-full w-4 h-4 flex items-center justify-center mt-1">
          !
        </span>
        <span>The best match to each field has been auto-selected.</span>
      </div>

      {/* Section Title */}
      <h3 className="text-[16px] text-black font-medium mb-2">PO Details</h3>

      {/* Table Header */}
      <div className="flex border-b gap-3 border-[#E3e3e3] py-2 px-3 mb-3 text-[16px] text-black font-normal border rounded-md bg-[#F9FBFF]">
        <div className="w-[160px]">OnAct Field</div>
        <div>IMPORTED File Headers</div>
      </div>

      <div className="overflow-x-auto px-3"> 
        {systemFields.map((field, idx) => {
          const apiKey = reversePoLabelMap[field];
          const isRequired = required_columns.includes(apiKey);
          return (
            <div key={idx} className="flex flex-row items-center mb-4 gap-3">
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
