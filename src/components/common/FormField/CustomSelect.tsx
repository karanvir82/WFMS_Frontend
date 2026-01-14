// components/common/CustomSelect.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface CustomSelectProps {
  value?: string;
  placeholder?: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
}

export const CustomSelect = ({
  value,
  placeholder = "Select",
  options,
  onChange,
  className = "",
}: CustomSelectProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className={`relative w-full ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between border border-gray-light-8 px-3 py-1.5 text-sm bg-white ${className}`}
      >
        <span className={value ? "text-black" : "text-[#b1b1b1]"}>
          {value || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform text-[#b1b1b1] ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 mt-1 border border-gray-light-8 bg-white z-50  cursor-pointer text-black">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className="w-full text-black text-left px-2 text-xs hover:bg-gray-light-2 mt-1"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
