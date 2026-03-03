"use client";

import { FILTER_OPERATORS } from "@/components/Admin/workdone/constants/workdone.constant";
import { NumberFilterValue } from "@/types/filters";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { FilterIcon } from "@/components/Admin/svg/svg";

interface NumberColumnFilterProps {
  columnKey: string;
  selectedValue?: NumberFilterValue;
  onChange: (value: NumberFilterValue) => void;
}
const NumberColumnFilter: React.FC<NumberColumnFilterProps> = ({
  selectedValue,
  onChange,
}) => {
  const [operator, setOperator] = useState(selectedValue?.operator || "eq");
  const [value, setValue] = useState(
    selectedValue?.value !== undefined && selectedValue?.value !== null
      ? String(selectedValue.value)
      : "",
  );
  const [valueTo, setValueTo] = useState(
    selectedValue?.valueTo !== undefined && selectedValue?.valueTo !== null
      ? String(selectedValue.valueTo)
      : "",
  );
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  );
  const buttonRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!selectedValue) return;
    setOperator(selectedValue.operator || "eq");
    setValue(
      selectedValue.value !== undefined && selectedValue.value !== null
        ? String(selectedValue.value)
        : "",
    );
    setValueTo(
      selectedValue.valueTo !== undefined && selectedValue.valueTo !== null
        ? String(selectedValue.valueTo)
        : "",
    );
  }, [selectedValue]);

  useEffect(() => {
    onChangeRef.current?.({
      operator,
      value: value === "" ? undefined : Number(value),
      valueTo:
        operator === "between"
          ? valueTo === ""
            ? undefined
            : Number(valueTo)
          : undefined,
    });
  }, [operator, value, valueTo]);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownWidth = 190;
    const screenWidth = window.innerWidth;

    let left = rect.left - 80;
    if (rect.left + dropdownWidth > screenWidth) {
      left = screenWidth - dropdownWidth - 10;
    }

    setPosition({
      top: rect.bottom + 6,
      left: Math.max(10, left),
    });
  }, []);

  useEffect(() => {
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleScroll = () => updatePosition();
    const handleResize = () => updatePosition();

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest(".number-filter-dropdown")
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const dropdown = (
    <div
      className="filter-dropdown"
      style={{
        position: "fixed",
        top: position?.top,
        left: position?.left,
        zIndex: 9999,
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white shadow-md p-3 rounded w-48 border border-gray-100">
        <select
          value={operator}
          onChange={(e) => setOperator(e.target.value)}
          className="w-full mb-2 border p-1 text-xs rounded"
        >
          {FILTER_OPERATORS.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter value"
          className="w-full border p-1 text-xs mb-2 rounded"
        />

        {operator === "between" && (
          <input
            type="number"
            value={valueTo}
            onChange={(e) => setValueTo(e.target.value)}
            placeholder="Enter max value"
            className="w-full border p-1 text-xs rounded"
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      <div ref={buttonRef}>
        <FilterIcon
          className="cursor-pointer text-gray-500 hover:text-blue-600 -ml-2"
          onClick={(e) => {
            e.stopPropagation();
            if (!open) {
              updatePosition();
            }
            setOpen((prev) => !prev);
          }}
        />
      </div>
      {open && position && createPortal(dropdown, document.body)}
    </>
  );
};
export default NumberColumnFilter;