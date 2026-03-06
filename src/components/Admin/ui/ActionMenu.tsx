import React, { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Eye, Edit, Trash2, Copy } from "lucide-react";

interface ActionMenuProps {
  onView: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onEdit: () => void;
  onDelete?: () => void; // Make onDelete optional
  canEdit: boolean;
  canDelete?: boolean; // New prop for delete permission
  triggerIcon?: React.ReactNode;
  onDuplicate?: () => void;
  canDuplicate?: boolean;
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  onView,
  onEdit,
  onDelete,
  onDuplicate,
  canEdit,
  canDelete = false,
  triggerIcon,
  canDuplicate = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsOpen(false);
    if (onDelete) {
      onDelete(); // Safe call since we check if it exists
    }
  };

  return (
    <div className="relative justify-center items-center" ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="p-1 rounded bg-gray-100 text-gray-500 transition-colors"
      >
        {triggerIcon ?? <MoreHorizontal size={16} />}
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1 w-24 bg-white border border-gray-200 rounded shadow-lg z-50 py-1 animate-in fade-in zoom-in-95 duration-100">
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

          {/* Only show Edit if canEdit is true */}
          {canEdit && (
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

          {/* Only show Delete if canDelete is true */}
          {canDelete && (
            <button
              onClick={handleDeleteClick}
              className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 size={12} className="text-red-500" />
              Delete
            </button>
          )}

          {/* Only show Duplicate if canDuplicate is true */}
          {canDuplicate && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
                onDuplicate?.();
              }}
              className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <Copy className="text-gray-500 w-5 h-5" />
              Duplicate
            </button>
          )}
        </div>
      )}
    </div>
  );
};
