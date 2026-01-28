"use client";
import { ChevronDown } from "lucide-react";

interface Props {
  title: string;
  rightLabel?: string;
  active?: boolean;
  onClick: () => void;
}

export const ExpenseAccordion = ({
  title,
  rightLabel,
  active,
  onClick,
}: Props) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2  rounded-sm text-sm
    bg-[#f9f9f9] hover:bg-gray-100`}
    >
      <div className="flex items-center gap-2 text-gray-light-9">
        <span>{title}</span>
        {rightLabel && (
          <span className="text-blue-light-7 text-xs">{rightLabel}</span>
        )}
      </div>

      <svg
        className={`w-3 h-3 text-[#b1b1b1] transition-transform ${
          active ? "rotate-180" : ""
        }`}
        viewBox="0 0 10 6"
        fill="currentColor"
      >
        <polygon points="0,0 10,0 5,6" />
      </svg>
    </button>
  );
};
