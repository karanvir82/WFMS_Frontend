import React from "react";
import { cn } from "@/utils/classMerge";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const getStatusStyle = (s: string) => {
    const upper = s?.toUpperCase();
    // Matching the reference code colors
    if (upper === "COMPLETED" || upper.includes("APPROVED")) return "text-green-light-8 font-medium";
    if (upper === "WIP" || upper === "SUBMITTED") return "text-yellow-light-5 font-medium";
    if (upper === "PENDING" || upper === "OPEN") return "text-blue-light-2 font-medium";
    if (upper === "REJECTED") return "text-red-500 font-medium";
    return "text-gray-500";
  };

  return (
    <span className={cn(getStatusStyle(status), className)}>
      {status}
    </span>
  );
};