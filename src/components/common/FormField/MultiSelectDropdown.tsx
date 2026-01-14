"use client";

import { useState } from "react";
import { Chip } from "./Chip";

interface Option {
  label: string;
  value: string;
}

interface Props {
  options: Option[];
  value: string[];
  onChange: (val: string[]) => void;
  placeholder?: string;
}

export const MultiSelectDropdown = ({
  options,
  value,
  onChange,
  placeholder,
}: Props) => {
  const [open, setOpen] = useState(false);

  const toggle = (val: string) => {
    onChange(
      value.includes(val) ? value.filter((v) => v !== val) : [...value, val]
    );
  };

  return (
    <div className="relative space-y-1">
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between border border-[#E3E3E3] text-[#b1b1b1] font-normal  px-3 py-1.5 text-sm cursor-pointer bg-white"
      >
        <span className="text-[#b1b1b1]">{placeholder}</span>

        {/* Dropdown Icon */}
        <svg
          className={`w-3 h-3 text-[#B1B1B1] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 10 6"
          fill="currentColor"
        >
          <polygon points="0,0 10,0 5,6" />
        </svg>
      </div>

      {open && (
        <div className="absolute z-10 bg-white border w-1/3">
          {options.map((opt) => (
            <label key={opt.value} className="flex gap-2 px-3 py-2">
              <input
                type="checkbox"
                checked={value.includes(opt.value)}
                onChange={() => toggle(opt.value)}
              />
              {opt.label}
            </label>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {value.map((item) => (
          <Chip key={item} label={item} onRemove={() => toggle(item)} />
        ))}
      </div>
    </div>
  );
};
