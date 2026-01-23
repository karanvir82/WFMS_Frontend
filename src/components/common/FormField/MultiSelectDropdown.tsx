"use client";

import { useState } from "react";
import { Chip } from "./Chip";

interface Option {
  label: string;
  value: string | number;
}

interface Props {
  options: Option[];
  value: (string | number)[];
  onChange: (val: (string | number)[]) => void;
  placeholder?: string;
  isLoading?: boolean;   // real loading (API)
  disabled?: boolean;    // purpose not selected
  renderChips?: boolean;
}


export const MultiSelectDropdown = ({
  options,
  value,
  onChange,
  placeholder,
  isLoading = false,
  disabled = false,
  renderChips = true,
}: Props) => {
  const [open, setOpen] = useState(false);

  const toggle = (val: string | number) => {
    onChange(
      value.includes(val)
        ? value.filter((v) => v !== val)
        : [...value, val]
    );
  };

  const isBlocked = isLoading || disabled;

  return (
    <div className="relative space-y-1">
      <div
        onClick={() => {
          if (!isBlocked) setOpen(!open);
        }}
        className={`flex items-center justify-between border px-3 py-1.5 text-sm bg-white
        ${
          isBlocked
            ? "cursor-not-allowed text-gray-9 bg-gray-1"
            : "cursor-pointer text-gray-9"
        }`}
      >
        <span>
          {isLoading
            ? "Loading..."
            : placeholder}
        </span>

        <svg
          className={`w-3 h-3 transition-transform text-gray-9 ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 10 6"
          fill="currentColor"
        >
          <polygon points="0,0 10,0 5,6" />
        </svg>
      </div>

      {open && !isBlocked && (
        <div className="absolute z-10 bg-white border w-full">
          {options.map((opt) => (
            <label
              key={opt.value}
              className="flex gap-2 px-3 py-1 hover:bg-gray-2"
            >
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

      {renderChips && (
        <div className="flex flex-wrap gap-2">
          {value.map((id) => {
            const label =
              options.find((o) => o.value === id)?.label ?? String(id);

            return (
              <Chip
                key={id}
                label={label}
                onRemove={() => toggle(id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

