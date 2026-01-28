"use client";

import React, { useState } from "react";

// --- Types ---
export interface PageHeaderAction {
  label: string;
  onClick: () => void;
}

interface PageHeaderProps {
  title: string;
  dropdownItems?: PageHeaderAction[];
  className?: string;
}

// Internal Icon Component
function DropdownHeaderIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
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
  );
}

export const PageHeader: React.FC<PageHeaderProps> = ({ 
  title, 
  dropdownItems, 
  className 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // If no dropdown items, just render the text
  if (!dropdownItems || dropdownItems.length === 0) {
    return (
      <div className={`flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 ${className}`}>
        {title}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
        {/* Backdrop to close dropdown when clicking outside */}
        {isOpen && (
            <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setIsOpen(false)} 
            />
        )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 relative z-50"
      >
        <span>{title}</span>
        <DropdownHeaderIcon
          className={`w-5 h-5 text-black transform transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {dropdownItems.map((item, index) => (
            <div key={index} className="py-1">
              <button
                onClick={() => {
                  item.onClick();
                  setIsOpen(false);
                }}
                className="w-full text-left px-4 py-1 text-base text-black hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {item.label}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};