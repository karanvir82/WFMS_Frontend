"use client";
import React, { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";

export interface SearchCheckboxOption {
  label: string;
  value: string | number;
}

interface SearchCheckboxDropdownProps {
  options: SearchCheckboxOption[];
    selectedValue: (string | number)[];
  onChange: (value: (string | number)[]) => void;
  onClose?: () => void; // Add this prop
  placeholder?: string;
  height?: string;
  className?: string;
  onSearch?: (query: string) => void;
}

const SearchCheckboxDropdown: React.FC<SearchCheckboxDropdownProps> = ({
  options,
  selectedValue,
  onChange,
  onClose, // Add this
  placeholder = "Search",
  height = "h-72",
  className = "",
  onSearch,
}) => {
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!onSearch) return;
    const handler = setTimeout(() => {
      onSearch(search);
    }, 300);

    return () => clearTimeout(handler);
  }, [search, onSearch]);

  const filteredOptions = useMemo(() => {
    if (onSearch) {
      // When backend search is enabled, rely on parent-provided options
      return options;
    }

    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search, onSearch]);

const handleCheckboxClick = (
  e: React.MouseEvent,
  value: string | number
) => {
  e.preventDefault();
  e.stopPropagation();

  let updated: (string | number)[];

  if (selectedValue.includes(value)) {
    // remove
    updated = selectedValue.filter((v) => v !== value);
  } else {
    // add
    updated = [...selectedValue, value];
  }

  onChange(updated);
};

  return (
    <>
      <style>{`
        .thin-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .thin-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .thin-scrollbar::-webkit-scrollbar-thumb {
          background-color: #c1c1c1;
          border-radius: 10px;
        }
        .thin-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #a8a8a8;
        }
        .thin-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #c1c1c1 transparent;
        }
      `}</style>
      
      <div
        className={`w-40 bg-white rounded-[7px] shadow-md pr-2 pb-3 pt-1 ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search */}
        <div className="rounded-[6px]">
          <div className="shadow-[0px_5.36px_5.36px_0px_#00000040] relative mb-2">
            <Search className="absolute ml-2 left-0 top-1/2 -translate-y-1/2 text-[#0E3A7A] w-3 h-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                e.stopPropagation();
                setSearch(e.target.value);
              }}
              onClick={(e) => e.stopPropagation()}
              placeholder={placeholder}
              className="w-full pl-8 px-2 py-1 text-[11px] font-normal focus:outline-none text-black placeholder:text-[#0e3a7a]"
            />
          </div>
        </div>

        {/* List */}
        <div className={`max-h-72 overflow-y-auto thin-scrollbar`}>
          {filteredOptions.length === 0 && (
            <div className="text-gray-400 text-sm text-center py-4">
              No results found
            </div>
          )}

          {filteredOptions.map((option) => (
            <div
              key={option.value}
              className="flex items-center gap-2 py-1 cursor-pointer ml-2 border-b border-[#E0E0E0] hover:bg-gray-50"
              onClick={(e) => handleCheckboxClick(e, option.value)}
            >
              <input
                type="checkbox"
              checked={selectedValue.includes(option.value)}
                onChange={() => {}} // Empty onChange to avoid React warning
                onClick={(e) => e.stopPropagation()}
                className="w-3 h-3 accent-blue-600 border-[#2d2d2d] pointer-events-none"
              />
              <span className="text-[#2d2d2d] font-normal text-[10px] select-none">
                {option.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default SearchCheckboxDropdown;