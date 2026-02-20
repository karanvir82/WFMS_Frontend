import React from "react";

interface SummaryTableShimmerRowProps {
  columns?: number;
}

const SummaryTableShimmerRow: React.FC<SummaryTableShimmerRowProps> = ({
  columns = 4,
}) => (
  <tr>
    <td className="pl-2"></td>
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index} className="px-2 py-2">
        <div className="h-4 w-1/3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </td>
    ))}
  </tr>
);

export default SummaryTableShimmerRow;
