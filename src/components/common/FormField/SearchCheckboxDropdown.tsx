"use client";
import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";

export interface SearchCheckboxOption {
  label: string;
  value: string | number;
}

interface SearchCheckboxDropdownProps {
  options: SearchCheckboxOption[];
  selectedValues: (string | number)[];
  onChange: (values: (string | number)[]) => void;
  placeholder?: string;
  height?: string; // ex: "h-64"
  className?: string;
}

const SearchCheckboxDropdown: React.FC<SearchCheckboxDropdownProps> = ({
  options,
  selectedValues,
  onChange,
  placeholder = "Search",
  height = "h-72",
  className = "",
}) => {
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search]);

  const handleToggle = (value: string | number) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter((v) => v !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  return (
    <div
      className={`w-36 max-h-40 h-fit bg-white rounded-[7px] shadow-md pr-2 pb-3 pt-1${className}`}
    >
      {/* Search */}
      <div className="rounded-[6px]">
     <div className="shadow-[0px_5.36px_5.36px_0px_#00000040] relative mb-2 ">

        <Search className="absolute  ml-2 left-0 top-1/2 -translate-y-1/2 text-[#0E3A7A] w-3 h-3 " />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-8 px-2 py-1 text-[11px] font-normal focus:outline-none  text-black placeholder:text-[#0e3a7a]"
        />
      </div>
      </div>

      {/* List */}
      <div className={`overflow-y-auto `}>
        {filteredOptions.length === 0 && (
          <div className="text-gray-400 text-sm text-center py-4">
            No results found
          </div>
        )}

        {filteredOptions.map((option) => (
          <label
            key={option.value}
            className="flex items-center gap-2 py-1 cursor-pointer ml-2 border-b border-[#E0E0E0] "
          >
            <input
              type="checkbox"
              checked={selectedValues.includes(option.value)}
              onChange={() => handleToggle(option.value)}
              className="w-3 h-3 accent-blue-600 border-[#2d2d2d]"
            />
            <span className="text-[#2d2d2d] font-normal text-[10px] ">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default SearchCheckboxDropdown;
