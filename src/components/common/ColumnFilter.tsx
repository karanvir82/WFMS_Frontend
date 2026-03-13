"use client";

import React, {
  useMemo,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import SearchCheckboxDropdown from "./FormField/SearchCheckboxDropdown";
import { FilterIcon } from "../Admin/svg/svg";

interface ColumnFilterProps {
  columnKey: string;
  options: { label: string; value: string | number }[];
selectedValue: (string | number)[];
onChange: (value: (string | number)[]) => void;
  containerRef?: React.RefObject<HTMLElement>;
  onSearchOptions?: (query: string) => void;
}

export function ColumnFilter({
  columnKey,
  options,
  selectedValue,
  onChange,
  onSearchOptions,
}: ColumnFilterProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const buttonRef = useRef<HTMLDivElement>(null);

 const handleChange = (value: (string | number)[]) => {
  onChange(value);
};

  const updatePosition = useCallback(() => {
    if (open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();

      // 🔥 Check if button is still in viewport
      const isInViewport =
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= window.innerHeight &&
        rect.right <= window.innerWidth;

      // 🔥 If button is out of viewport, close the dropdown
      if (!isInViewport) {
        setOpen(false);
        return;
      }

      const dropdownWidth = 150;
      const screenWidth = window.innerWidth;

      let left = rect.left - 80;
      if (rect.left + dropdownWidth > screenWidth) {
        left = screenWidth - dropdownWidth - 10;
      }

      setPosition({
        top: rect.bottom + 6,
        left: Math.max(10, left),
      });
    }
  }, [open]);

  useEffect(() => {
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleScroll = () => {
      updatePosition();
    };

    const handleResize = () => {
      updatePosition();
    };

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, updatePosition]);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node) &&
        !(e.target as Element).closest(".filter-dropdown")
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <>
      <div ref={buttonRef}>
        <FilterIcon
          className="cursor-pointer text-gray-500 hover:text-blue-600 -ml-2"
          onClick={(e) => {
            e.stopPropagation();

            if (!open && buttonRef.current) {
              const rect = buttonRef.current.getBoundingClientRect();

              const dropdownWidth = 150;
              const screenWidth = window.innerWidth;

              let left = rect.left;
              if (rect.left + dropdownWidth > screenWidth) {
                left = screenWidth - dropdownWidth - 10;
              }

              setPosition({
                top: rect.bottom + 6,
                left: Math.max(10, left),
              });
            }

            setOpen((prev) => !prev);
          }}
        />
      </div>

      {open && position &&
        createPortal(
          <div
            className="filter-dropdown"
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              zIndex: 9999,
            }}
          >
            <SearchCheckboxDropdown
              options={options}
              selectedValue={selectedValue}
              onChange={handleChange}
              onClose={() => setOpen(false)} 
              onSearch={onSearchOptions}
            />
          </div>,
          document.body,
        )}
    </>
  );
}