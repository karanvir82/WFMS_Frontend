"use client";
import React, { useState } from "react";

export default function Filter() {
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("This Month");

  const [isKeywordDropdownOpen, setIsKeywordDropdownOpen] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState("Keywords");

  const toggleDateDropdown = () => setIsDateDropdownOpen(!isDateDropdownOpen);
  const toggleKeywordDropdown = () =>
    setIsKeywordDropdownOpen(!isKeywordDropdownOpen);

  const handleDateSelect = (option: string) => {
    setSelectedDate(option);
    setIsDateDropdownOpen(false);
  };

  const handleKeywordSelect = (option: string) => {
    setSelectedKeyword(option);
    setIsKeywordDropdownOpen(false);
  };

  const dateOptions = [
    "Today",
    "This Month",
    "Previous Month",
    "Previous Quater",
    "Previous Year",
  ];
  const keywordOptions = ["Keywords", "Name", "Site ID", "Expense Type"];

  return (
    <>
      <div className="flex items-center gap-4  mb-2">
        <div className="relative ">
          <button
            onClick={toggleDateDropdown}
            className="flex items-center space-x-2  text-sm font-normal text-[#5C5C5C] bg-[#FAFAFA] px-2  rounded-md border border-[#e5e5e5] hover:text-gray-900"
          >
            <img
              src="/images/icon/clock-icon.svg"
              alt="clock"
              className="w-4 h-4 text-[#5C5C5C]"
            />
            <span>{selectedDate}</span>
            <svg
              className={`w-6 h-7 text-[#b1b1b1] transform transition-transform ${
                isDateDropdownOpen ? "rotate-180" : ""
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M5.25 7.5l4.75 5 4.75-5H5.25z" />
            </svg>
          </button>

          {isDateDropdownOpen && (
            <div className="absolute left-0 mt-1 w-38 bg-white rounded-md shadow-lg border border-[#e5e5e5] z-50">
              <div className="py-1">
                {dateOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleDateSelect(option)}
                    className="flex items-center gap-2 w-full px-3.5 py-1 text-xs text-[#2d2d2d] hover:bg-gray-100 whitespace-nowrap"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full flex items-center justify-center ${
                        selectedDate === option
                          ? "border-[#1763D0] bg-[#1763D0] border-[5px] "
                          : "border-[#2d2d2d] border-[1px] "
                      }`}
                    >
                      {selectedDate === option && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    {option}
                  </button>
                ))}
                <div className="flex items-center gap-2 w-full px-3.5 py-1 text-xs text-[#2d2d2d] hover:bg-gray-100  border-t border-[#e5e5e5] whitespace-nowrap">
                  Custom Date
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Keyword Dropdown */}
        <div className="relative">
          <button
            onClick={toggleKeywordDropdown}
            className="flex items-center space-x-2 text-sm font-normal text-[#5C5C5C] bg-[#FAFAFA] px-2 rounded-md border border-[#e5e5e5] hover:text-gray-900"
          >
            <svg
              className="w-4 h-4 text-[#5C5C5C] font-light"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
            <span>{selectedKeyword}</span>
            <svg
              className={`w-6 h-7 text-[#b1b1b1] transform transition-transform ${
                isKeywordDropdownOpen ? "rotate-180" : ""
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M5.25 7.5l4.75 5 4.75-5H5.25z" />
            </svg>
          </button>

          {isKeywordDropdownOpen && (
            <div className="absolute left-0 mt-1 w-38 bg-white rounded-md shadow-lg border border-[#e5e5e5] z-50">
              <div className="py-1">
                {keywordOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleKeywordSelect(option)}
                    className="flex items-center gap-2 w-full px-4 py-1 text-xs text-[#2d2d2d] hover:bg-gray-100"
                  >
                    {/* Circle radio style */}
                    <span
                      className={`w-2.5 h-2.5 rounded-full border flex items-center justify-center ${
                        selectedKeyword === option
                          ? "border-[#1763D0] bg-[#1763D0] border-[5px] "
                          : "border-[#2d2d2d] border-[1px] "
                      }`}
                    >
                      {selectedKeyword === option && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button className="flex items-center space-x-2  text-sm font-normal text-[#5C5C5C] bg-[#FAFAFA] px-6  rounded-md border border-[#e5e5e5] hover:text-gray-900">
          {" "}
          <span>Add Filter</span>
          <span className="text-lg">+</span>
        </button>
      </div>
    </>
  );
}
