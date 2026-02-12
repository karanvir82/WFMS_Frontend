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
      className={`w-72 bg-white rounded-xl shadow-md p-4 ${className}`}
    >
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-700 w-5 h-5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-300 text-blue-900"
        />
      </div>

      {/* List */}
      <div className={`overflow-y-auto ${height} space-y-2`}>
        {filteredOptions.length === 0 && (
          <div className="text-gray-400 text-sm text-center py-4">
            No results found
          </div>
        )}

        {filteredOptions.map((option) => (
          <label
            key={option.value}
            className="flex items-center gap-3 py-2 border-b border-gray-200 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedValues.includes(option.value)}
              onChange={() => handleToggle(option.value)}
              className="w-4 h-4 accent-blue-600"
            />
            <span className="text-gray-700 text-sm">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default SearchCheckboxDropdown;
