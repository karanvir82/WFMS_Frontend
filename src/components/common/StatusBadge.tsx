import React from "react";
import { cn } from "@/utils/classMerge";


export const WCC_STATUS_COLORS: Record<string, string> = {
  ACCEPTED: "text-green-light-9",
  COMPLETED: "text-green-light-9",
  APPROVED: "text-green-light-9",
  SUBMITTED: "text-green-light-9",
  "IN PROGRESS": "text-yellow-light-5",
  WIP: "text-yellow-light-5",
  PENDING: "text-yellow-light-3",
  "SUBMITTED FOR WCC": "text-blue-light-2",
  "READY FOR WCC SUBMISSION": "text-yellow-light-5",
  "RETURNED FOR CORRECTION": "text-red-light-1",
  OPEN: "text-blue-light-2",
  SUBMIT: "text-blue-light-2",

  REJECT: "text-red-light-1",
  REJECTED: "text-red-light-1",
  REVERTED:"text-red-light-1",
  "REJECT WITH AMENDMENT": "text-red-light-1",
  NA: "text-red-light-1",

  INVOICED: "text-gray-16",
"NOT SUBMITTED FOR WCC": "text-gray-500",
  DEFAULT: "text-gray-500",
};


export const getWccStatusColor = (status: string) => {
  if (!status) return WCC_STATUS_COLORS.DEFAULT;
  
  // Use exact match only - the status string should already be formatted
  return WCC_STATUS_COLORS[status] || WCC_STATUS_COLORS.DEFAULT;
};


interface StatusBadgeProps {
  status: string;
  className?: string;
}


export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className,
}) => {

  const colorClass = getWccStatusColor(status);

  return (
    <span className={cn(colorClass, "font-semibold text-[12px]", className)}>
      {status}
    </span>
  );
};
