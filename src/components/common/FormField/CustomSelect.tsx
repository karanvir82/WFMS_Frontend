// components/common/CustomSelect.tsx
"use client";

import { useState, useRef, useEffect } from "react";

interface SelectOption {
  label: string;
  value: string | number;
}

interface CustomSelectProps {
  value?: string | number | null;
  placeholder?: string;
  options: SelectOption[];
  onChange: (value: string | number) => void;
  className?: string;
  isLoading?: boolean;
  disabled?: boolean;
}

export const CustomSelect = ({
  value,
  placeholder = "Select",
  options,
  onChange,
  className = "",
  isLoading = false,
  disabled = false,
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
          if (isLoading || disabled) return;
          setOpen(!open);
        }}
        className={`w-full flex items-center justify-between border border-gray-8 px-3 py-1.5 text-sm bg-white
          ${isLoading || disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}${className}
        `}
      >
        <span className={value ? "text-black" : "text-gray-9"}>
          {isLoading
            ? "Loading..."
            : options.find((o) => o.value === value)?.label || placeholder}
        </span>

        <svg
          className={`w-3 h-3 text-gray-9 transition-transform ${
            open && !isLoading ? "rotate-180" : ""
          }`}
          viewBox="0 0 10 6"
          fill="currentColor"
        >
          <polygon points="0,0 10,0 5,6" />
        </svg>
      </button>

      {/* Dropdown */}
     {/* Dropdown */}
{open && !isLoading && (
  <div className="absolute left-0 right-0 mt-1 border border-gray-8 bg-white z-50">
    {options.length === 0 ? (
      <div className="px-3 py-2 text-sm text-gray-9 text-center">
        No data available
      </div>
    ) : (
      options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => {
            onChange(opt.value);
            setOpen(false);
          }}
          className="w-full text-left px-3 py-1 text-sm hover:bg-gray-2"
        >
          {opt.label}
        </button>
      ))
    )}
  </div>
)}

    </div>
  );
};
