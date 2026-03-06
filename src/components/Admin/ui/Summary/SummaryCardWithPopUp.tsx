import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { SummaryItem } from "./Types/SummaryProps";

interface SummaryCardWithPopupProps extends SummaryItem {
  showPopup?: boolean;
}

const SummaryCardWithPopup: React.FC<SummaryCardWithPopupProps> = ({
  icon,
  bg = "bg-gray-100",
  title,
  count,
  breakdown,
}) => {
  const [showPopup, setShowPopup] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

const updatePosition = useCallback(() => {
  if (showPopup && cardRef.current) {
    const rect = cardRef.current.getBoundingClientRect();
    const popupWidth = 220; // approximate popup width
    const padding = 12;

    let left = rect.left + rect.width / 2;

    // Prevent overflow on right
    if (left + popupWidth / 2 > window.innerWidth - padding) {
      left = window.innerWidth - popupWidth / 2 - padding;
    }

    // Prevent overflow on left
    if (left - popupWidth / 2 < padding) {
      left = popupWidth / 2 + padding;
    }

    setPosition({
      top: rect.bottom ,
      left: left,
    });
  }
}, [showPopup]);

  useEffect(() => {
    updatePosition();
  }, [showPopup, updatePosition]);

  useEffect(() => {
    if (!showPopup) return;

    const handleScroll = () => updatePosition();
    const handleResize = () => updatePosition();

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [showPopup, updatePosition]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShowPopup(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowPopup(false);
    }, 200);
  };

  const hasBreakdown = breakdown && (breakdown.completed !== undefined || breakdown.submitted !== undefined);

  return (
    <>
      <div
        ref={cardRef}
        className="relative cursor-pointer"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex items-center gap-4">
          {icon && (
            <div
              className={`w-12 h-12 ${bg} rounded-full flex items-center justify-center`}
            >
              {icon}
            </div>
          )}

          <div>
            <div className="text-base text-gray-13 mb-1 whitespace-nowrap">
              {title}
            </div>
            <div className="text-base font-normal text-black">{count}</div>
          </div>
        </div>
      </div>

      {/* Popup Portal */}
      {showPopup && hasBreakdown && position &&
        createPortal(
          <div
            className="fixed z-[9999] animate-in fade-in zoom-in duration-200"
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
              transform: "translateX(-50%)",
            }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {/* Arrow Triangle */}
            <div className="relative">
              {/* Triangle pointing up to the card */}
              {/* <div 
                className="absolute left-1/2 transform -translate-x-1/2 -top-2 w-0 h-0 
                           border-l-8 border-r-8 border-b-8 
                           border-l-transparent border-r-transparent border-b-white 
                           drop-shadow-[0_-2px_2px_rgba(0,0,0,0.1)]"
                style={{ filter: "drop-shadow(0 -1px 1px rgba(0,0,0,0.1))" }}
              /> */}
              
              {/* Main popup content */}
              <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[200px] mt-2">
                <div className="text-sm font-medium text-gray-700 mb-2 border-b pb-1">
                  Breakdown
                </div>
                
                {breakdown.completed !== undefined && (
                  <div className="flex justify-between items-center mb-1 text-sm">
                    <span className="text-gray-600">Completed Sites:</span>
                    <span className="font-medium ">
                      {typeof breakdown.completed === 'number' 
                        ? `₹ ${breakdown.completed.toLocaleString()}`
                        : breakdown.completed}
                    </span>
                  </div>
                )}
                
                {breakdown.submitted !== undefined && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Submitted Sites:</span>
                    <span className="font-medium ">
                      {typeof breakdown.submitted === 'number'
                        ? `₹ ${breakdown.submitted.toLocaleString()}`
                        : breakdown.submitted}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default SummaryCardWithPopup;