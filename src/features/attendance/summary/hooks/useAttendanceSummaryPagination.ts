import { useState } from "react";
import type { UseAttendanceSummaryPaginationOptions } from "@/features/attendance/summary/types/summary.types";

export const useAttendanceSummaryPagination = ({
  initialPage = 1,
  initialPageSize = 20,
}: UseAttendanceSummaryPaginationOptions = {}) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(initialPageSize);

  const resetPage = () => {
    setCurrentPage(1);
  };

  return {
    currentPage,
    itemsPerPage,
    setCurrentPage,
    setItemsPerPage,
    resetPage,
  };
};
