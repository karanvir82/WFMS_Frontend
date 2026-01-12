"use client";
import { useState } from "react";
import { Chip } from "./Chip";

interface Option {
  label: string;
  value: string;
}

interface Props {
  options: Option[];
  placeholder?: string;
}

export const MultiSelectDropdown = ({
  options,
  placeholder = "Select",
}: Props) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (value: string) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  return (
    <div className="relative space-y-1">
      {/* Trigger */}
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

      {/* Dropdown */}
      {open && (
        <div className="absolute z-10 bg-white border border-[#E3E3E3] w-1/3 max-h-48 overflow-auto shadow-sm">
          {options.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center text-black font-normal gap-2 px-3 py-2 hover:bg-gray-50 text-sm cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={() => toggle(opt.value)}
                className="border border-black"
              />
              {opt.label}
            </label>
          ))}
        </div>
      )}

      {/* Chips */}
      <div className="flex flex-wrap gap-2">
        {selected.map((item) => (
          <Chip key={item} label={item} onRemove={() => toggle(item)} />
        ))}
      </div>
    </div>
  );
};
