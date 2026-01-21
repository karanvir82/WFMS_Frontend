import React, { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Eye, Edit } from "lucide-react";

interface ActionMenuProps {
  onView: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onEdit: () => void;
  isFinance: boolean; // Added prop to control Edit visibility
}

export const ActionMenu: React.FC<ActionMenuProps> = ({ onView, onEdit, isFinance }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation(); // Prevent row expand
          setIsOpen(!isOpen);
        }}
        className="p-1 rounded hover:bg-gray-100 text-gray-500 transition-colors"
      >
        <MoreHorizontal size={16} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-24 bg-white border border-gray-200 rounded shadow-lg z-50 py-1 animate-in fade-in zoom-in-95 duration-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              onView(e);
            }}
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Eye size={12} className="text-gray-500" />
            View
          </button>
          {isFinance && ( // Conditionally render Edit option
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
                onEdit();
              }}
              className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <Edit size={12} className="text-gray-500" />
              Edit
            </button>
          )}
        </div>
      )}
    </div>
  );
};