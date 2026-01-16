"use client";
import React, { useState, useEffect } from "react";

interface TableSearchProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  debounceDelay?: number;
  className?: string;
  iconClassName?: string;
  inputClassName?: string;
}

const TableSearch: React.FC<TableSearchProps> = ({
  placeholder = "Search...",
  onSearch,
  debounceDelay = 300,
  className = "",
  iconClassName = "",
  inputClassName = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceDelay);

    return () => clearTimeout(timer);
  }, [query, debounceDelay]);

  // Trigger search when debounced query changes
  useEffect(() => {
    if (onSearch) {
      onSearch(debouncedQuery);
    }
  }, [debouncedQuery, onSearch]);

  const handleSearchClick = () => {
    setIsOpen(true);
    // Focus input when opening
    setTimeout(() => {
      const input = document.getElementById("table-search-input");
      if (input) input.focus();
    }, 10);
  };

  const handleBlur = () => {
    // Only close if input is empty
    if (!query.trim()) {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setQuery("");
      setIsOpen(false);
    }
  };

  return (
    <div className={`flex items-center gap-1 relative ${className}`}>
      <svg
        onClick={handleSearchClick}
        className={`w-4 h-4 text-[#2D2D2D] cursor-pointer hover:text-gray-800 ${iconClassName}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
          clipRule="evenodd"
        />
      </svg>

      {isOpen && (
        <div className="relative">
          <input
            id="table-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`
              ml-1 px-2 py-0.5 text-sm 
              bg-transparent border  border-[#e3e3e3] 
              rounded-none focus:outline-none 
              focus:ring-0 transition-colors duration-200 bg-white w-35
              ${inputClassName}
            `}
          />
        </div>
      )}
    </div>
  );
};

export default TableSearch;
