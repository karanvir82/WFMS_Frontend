import React, { useRef, useState } from "react";

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  totalPages: number;
  isLoading?: boolean;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalCount,
  pageSize,
  totalPages,
  isLoading = false,
  pageSizeOptions = [10, 20, 50, 100, 200],
  onPageChange,
  onPageSizeChange,
}) => {
  const [showPageSizeDropdown, setShowPageSizeDropdown] = useState(false);
  const pageSizeDropdownRef = useRef<HTMLDivElement>(null);

  const handlePageSizeClick = (size: number) => {
    onPageSizeChange(size);
    setShowPageSizeDropdown(false);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center  border-t border-[#e3e3e3] sm:justify-between px-2 py-2 bg-white dark:bg-gray-800 dark:text-white text-xs 2xl:text-[16px] gap-4">
      {/* Entries Info + Page Size */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="text-[#5C5C5C] font-thin text-xs 2xl:text-[16px]">
          Showing {(currentPage - 1) * pageSize + 1}–
          {Math.min(currentPage * pageSize, totalCount)} of {totalCount} entries
        </div>

        <div className="flex items-center space-x-2">
          <label
            htmlFor="entriesPerPage"
            className="text-xs 2xl:text-[16px] text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3"
          >
            Entries per page:
          </label>

          <div className="relative" ref={pageSizeDropdownRef}>
            <button
              onClick={() => setShowPageSizeDropdown(!showPageSizeDropdown)}
              className="flex items-center cursor-pointer gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-xs 2xl:text-[16px] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              <span>{pageSize}</span>
              <svg
                className={`w-4 h-4 text-gray-600 cursor-pointer transform transition-transform ${
                  showPageSizeDropdown ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {showPageSizeDropdown && (
              <div className="absolute cursor-pointer left-0 mt-[6px] w-14 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                <div className="py-1">
                  {pageSizeOptions.map((size) => (
                    <button
                      key={size}
                      onClick={() => handlePageSizeClick(size)}
                      className={`w-full cursor-pointer text-left px-4 py-1 text-xs 2xl:text-[16px] hover:bg-gray-100 dark:hover:bg-gray-700 ${
                        pageSize === size
                          ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pagination Buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || isLoading}
          className="flex items-center gap-1 px-3 py-1 border cursor-pointer border-[#e3e3e3] dark:border-[#e5e5e5] rounded text-xs 2xl:text-[16px] text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isLoading && currentPage > 1 ? (
            <>
              <div className="w-2.5 h-2.5 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="hidden sm:inline ">Previous</span>
              <span className="sm:hidden ">Prev</span>
            </>
          ) : (
            <>
              <span className="hidden sm:inline ">Previous</span>
              <span className="sm:hidden ">Prev</span>
            </>
          )}
        </button>

        <span className="px-2 text-xs 2xl:text-[16px] text-gray-700 dark:text-gray-300 whitespace-nowrap">
          {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || isLoading}
          className="flex items-center cursor-pointer gap-1 px-3 py-1 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded text-xs text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isLoading && currentPage < totalPages ? (
            <>
              <span className="hidden sm:inline ">Next</span>
              <span className="sm:hidden ">Next</span>
              <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            </>
          ) : (
            <>
              <span className="hidden sm:inline ">Next</span>
              <span className="sm:hidden ">Next</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Pagination;
