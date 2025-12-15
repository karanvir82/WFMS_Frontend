"use client";
import React from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  setCurrentPage: (page: number) => void;
  setItemsPerPage: (value: number) => void;
  totalEntries: number;
}

export default function Pagination({
  currentPage,
  totalPages,
  itemsPerPage,
  setCurrentPage,
  setItemsPerPage,
  totalEntries,
}: PaginationProps) {
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalEntries);

  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] =
    React.useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 px-4 py-2 flex items-center justify-between dark:border-[#e5e5e5] sm:px-6  border-t border-[#e3e3e3]">
      {/* Left side: entries info + per page selector */}
      <div className="hidden sm:flex-1 sm:flex sm:items-center flex-start gap-3">
        <div className="text-[#5C5C5C] font-thin text-[16px]">
          Showing {startIndex + 1}-{endIndex} of {totalEntries} entries
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[16px] text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3">
            Entries per page:
          </span>
          <div className="relative">
            <button
              onClick={() => setIsEntriesDropdownOpen(!isEntriesDropdownOpen)}
              className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-[#5C5C5C] font-light text-[16px] hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              <span>{itemsPerPage}</span>
              <svg
                className={`w-3.5 h-3.5 font-thin text-[#5C5C5C] transform transition-transform ${
                  isEntriesDropdownOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            {isEntriesDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-12 bg-white dark:bg-gray-800 rounded-sm shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                <div className="py-1">
                  {[10, 20, 50, 100, 200].map((value) => (
                    <button
                      key={value}
                      onClick={() => {
                        setItemsPerPage(value);
                        setIsEntriesDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-1 text-[16px] hover:bg-gray-100 dark:hover:bg-gray-700 ${
                        itemsPerPage === value
                          ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Previous / Next */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 text-[16px] text-[#5C5C5C] dark:text-[#5C5C5C] flex justify-center items-center text-center bg-white dark:bg-gray-800 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <p className="text-[16px] font-light text-black">
          {currentPage} of {totalPages}
        </p>
        <button
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 text-[16px] text-[#5C5C5C] dark:text-[#5C5C5C] flex justify-center items-center text-center bg-white dark:bg-gray-800 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
