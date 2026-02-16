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
    if (upper === "COMPLETED" || upper.includes("APPROVED")|| upper === "SUBMITTED") return "text-green-light-9 ";
    if (upper === "WIP" ) return "text-yellow-light-5 ";
    if ( upper === "OPEN") return "text-blue-light-2 ";
    if (upper === "REJECTED" ||upper==="NA") return "text-red-light-1 ";
    if(upper==="PENDING") return "text-yellow-light-3"
    return "text-gray-500";
  };

  return (
    <span className={cn(getStatusStyle(status), className)}>
      {status}
    </span>
  );
};