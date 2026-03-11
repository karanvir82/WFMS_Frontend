"use client";
import { useState,useRef,useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface POOption {
  id: number;
  number: string;
}

interface ChipProps {
  label: string;
  onRemove?: () => void;
  // Optional PO array for dropdown
  poOptions?: POOption[];
  selectedPO?: POOption | null;
  onSelectPO?: (option: POOption) => void;
  // Optional division (show divider between site and PO)
  showDivider?: boolean;

  dropdownTitle?: string;
}

export const Chip = ({
  label,
  onRemove,
  poOptions = [],
  selectedPO,
  onSelectPO,
  showDivider = false,
  dropdownTitle,
}: ChipProps) => {
  const [open, setOpen] = useState(false);
const chipRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (chipRef.current && !chipRef.current.contains(event.target as Node)) {
      setOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);
  const hasMultiplePOs = poOptions.length > 1;
  const hasSinglePO = poOptions.length === 1;
  const hasNoPO = poOptions.length === 0;
  
  // Only show selected PO if there is one
  const showSelectedPO = selectedPO || (hasSinglePO && poOptions[0]);

  return (
    <div   ref={chipRef} className="relative flex items-center gap-2 px-3 py-1 text-xs border border-gray-8 text-blue-light-6 rounded-md bg-white">
      {/* SITE NAME */}
      <span>{label}</span>

      {/* Divider - only show if we have PO section after it */}
      {(showDivider && (hasMultiplePOs || showSelectedPO)) && (
        <span className="mx-1 border-r border-gray-300 h-4" />
      )}

      {/* PO SECTION - Show only if there are POs */}
      {poOptions.length > 0 && (
        <>
          {hasMultiplePOs ? (
            // Multiple POs - Show dropdown trigger
            <div
              className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-0.5 rounded cursor-pointer hover:bg-blue-200 transition-colors"
              onClick={() => setOpen((prev) => !prev)}
            >
             <span>
  {selectedPO?.number || "PO"}
  </span>
  <span className="ml-1 ">

   {!(selectedPO?.number ) && poOptions.length} {!(selectedPO?.number )&&"orders"} 
</span>
              <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </div>
          ) : showSelectedPO ? (
            // Single PO - Just display it (no dropdown)
            <div className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
              {showSelectedPO.number}
            </div>
          ) : null}
        </>
      )}

      {/* DROPDOWN for multiple POs */}
   {open && hasMultiplePOs && (
  <div className="absolute top-full mt-2 left-0 bg-white border rounded-lg shadow-lg text-xs z-50 min-w-[200px] overflow-hidden">
    
    {/* HEADER */}
    {dropdownTitle && (
      <div className="px-3 py-2 text-[10px] tracking-widest text-gray-500 border-b bg-gray-50">
        {dropdownTitle}
      </div>
    )}

    {/* OPTIONS */}
    {poOptions.map((option) => (
      <div
        key={option.id}
        className={`px-3 py-2 hover:bg-gray-100 cursor-pointer flex justify-between ${
          selectedPO?.id === option.id ? "bg-blue-50 text-blue-700 font-medium" : ""
        }`}
        onClick={() => {
          onSelectPO?.(option);
          setOpen(false);
        }}
      >
        <span>{option.number}</span>
        <span className="text-gray-400 text-[10px]">#{option.id}</span>
      </div>
    ))}
  </div>
)}

      {/* REMOVE button */}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-blue-light-6 hover:text-blue-light-7 ml-1 text-sm font-medium"
          title="Remove site"
        >
          ×
        </button>
      )}
    </div>
  );
};