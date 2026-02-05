"use client";

import React from "react";
import { ListIcon } from "../../svg/svg";
import { formatDate, formatTime } from "@/utils/helper";

export interface ApprovalHistoryItem {
  role: string | null;
  status?: string | null;
  date?: string | null;
  amount?: number | null;
  remarks?: string | null;
}

interface HistoryPopoverProps {
  history: ApprovalHistoryItem[];
  title?: string;
  openDelay?: number; // Delay in ms before opening
  closeDelay?: number; // Delay in ms before closing
}

export const HistoryPopover: React.FC<HistoryPopoverProps> = ({
  history,
  title = "Edit History",
  openDelay = 200,
  closeDelay = 200,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [hoverTimer, setHoverTimer] = React.useState<NodeJS.Timeout | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, openDelay);
    
    setHoverTimer(timer);
  };

  const handleMouseLeave = () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    
    const timer = setTimeout(() => {
      setIsOpen(false);
    }, closeDelay);
    
    setHoverTimer(timer);
  };

  // Clear timer on unmount
  React.useEffect(() => {
    return () => {
      if (hoverTimer) clearTimeout(hoverTimer);
    };
  }, [hoverTimer]);

  // Optional: Close popover when pressing Escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  return (
    <div 
      className="relative inline-block" 
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        className="p-1 text-[#0E3A7A] hover:bg-blue-50 rounded-full transition-colors duration-150"
        aria-label="View history"
      >
        <ListIcon />
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 z-50 w-72 mt-2 bg-white rounded-lg shadow-lg border p-3"
          onMouseEnter={handleMouseEnter} // Keep open when hovering popover
          onMouseLeave={handleMouseLeave}
        >
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-normal text-[14px] text-gray-900">
              {title}
            </h3>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-gray-400 text-center">
              No history available
            </p>
          ) : (
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="flex">
                  <div className="relative flex flex-col items-center mr-3">
                    <div className="w-2.5 h-2.5 bg-white border-2 border-[#D9D9D9] rounded-full z-10"></div>
                    {idx < history.length - 1 && (
                      <div className="absolute left-[5px] top-[10px] h-full w-[1px] bg-[#D9D9D9] z-0"></div>
                    )}
                  </div>

                  <div className="flex-1 text-xs">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-normal text-black text-[12px]">
                        {item.role === "employee" ? "Field User" : item.role}
                      </span>
                      <span className="text-[11px] text-light font-light">
                        {formatDate(item.date || "")}, {formatTime(item.date || "")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-normal text-black text-[12px]">
                        Added:
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded text-center text-xs font-normal ${
                          item.status === "Completed" ||
                          item.status === "COMPLETED" ||
                          item.status === "APPROVED" ||
                          item.status === "Approved"
                            ? "bg-[#48952A] text-white"
                            : item.status === "Rejected"
                            ? "bg-[#FDF1CE] text-black"
                            : "bg-[#D9A300] text-white"
                        }`}
                      >
                        {item.amount
                          ? `Approved Rs ${item.amount}`
                          : `Approved Rs 0`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};