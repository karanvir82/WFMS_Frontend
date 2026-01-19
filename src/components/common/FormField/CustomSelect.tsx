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
    isLoading?: boolean;
  
}

export const CustomSelect = ({
  value,
  placeholder = "Select",
  options,
  onChange,
  className = "",
  isLoading = false,
}: CustomSelectProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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
        disabled={isLoading}
        onClick={() => {
          if (isLoading) return;
          setOpen(!open);
        }}
        className={`w-full flex items-center justify-between border border-gray-8 px-3 py-1.5 text-sm bg-white
          ${isLoading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
        `}
      >
        <span
          className={
            value
              ? "text-black"
             
              : "text-gray-9"
          }
        >
          {isLoading ? "Loading..." : value || placeholder}
        </span>

        <ChevronDown
          size={16}
          className={`transition-transform text-gray-9 ${
            open && !isLoading ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && !isLoading && (
        <div className="absolute left-0 right-0 mt-1 border border-gray-8 bg-white z-50">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-1 text-sm hover:bg-gray-2"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

