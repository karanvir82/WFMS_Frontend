"use client";

import { useState, ReactNode, useRef, useEffect } from "react";

interface MenuItem {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
}

interface MenuDropdownProps {
  items: MenuItem[];
  trigger?: ReactNode;
  align?: "left" | "right";
}

export const MenuDropdown = ({
  items,
  trigger,
  align = "right",
}: MenuDropdownProps) => {
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // ✅ HANDLE CLICK OUTSIDE
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center
        text-gray-500 hover:text-gray-700 border border-gray-300
        rounded-[3px] hover:bg-gray-100"
      >
        {trigger}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className={`absolute
          ${align === "right" ? "right-0" : "left-0"}
          mt-2 w-32 bg-white rounded-md shadow-md border z-50`}
        >
          {items.map((item, i) => (
            <button
              key={i}
              onClick={() => {
                item.onClick();

                setOpen(false);
              }}
              className="w-full px-4 py-2 text-sm text-left
              text-gray-700 hover:bg-gray-100
              flex items-center gap-2"
            >
              {item.icon}

              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
