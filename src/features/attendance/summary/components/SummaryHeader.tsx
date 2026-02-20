import React from "react";

import { ChevronDown, MoreVertical, Upload } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import type { SummaryHeaderProps } from "@/features/attendance/summary/types/summary.types";

const SummaryHeader: React.FC<SummaryHeaderProps> = ({
  title,
  showDetailView,
  isMenuOpen,
  isAttendanceDropdownOpen,
  onMenuToggle,
  onAttendanceDropdownToggle,
  onNavigateAttendanceClick,
  breadcrumbs,
  onExportClick,
}) => {
  return (
    <div className="flex justify-between items-center mb-1 mt-[-10px]">
      <div className="flex items-center space-x-2">
        <div className="relative status-dropdown">
          <button
            onClick={onAttendanceDropdownToggle}
            className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <span>{showDetailView ? "Attendance List" : title}</span>
            {!showDetailView && (
              <ChevronDown
                className={`w-4 h-4 text-black transform transition-transform ${
                  isAttendanceDropdownOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>
          {isAttendanceDropdownOpen && !showDetailView && (
            <div className="absolute left-0 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
              <div className="py-1">
                <button
                  onClick={onNavigateAttendanceClick}
                  className="w-full text-left px-4 py-1 text-base text-black hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Attendance Record
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center space-x-1">
        <Breadcrumbs items={breadcrumbs} />

        <div className="relative bg-[#fafafa] main-menu">
          <button
            onClick={onMenuToggle}
            className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
              <div className="py-1">
               
                <button
                  onClick={onExportClick}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <div className="flex gap-2">
                    <div>
                      <Upload className="w-3.5 h-3.5 mt-1 text-blue-600" />
                    </div>
                    <div>Export</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SummaryHeader;
