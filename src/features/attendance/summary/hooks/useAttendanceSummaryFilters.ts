import { useState } from "react";
import type {
  SummaryFilters,
  UseAttendanceSummaryFiltersOptions,
} from "@/features/attendance/summary/types/summary.types";

export const useAttendanceSummaryFilters = ({
  onPageReset,
}: UseAttendanceSummaryFiltersOptions) => {
  const [filters, setFilters] = useState<SummaryFilters>({});

  const handleFilterChange = (newFilters: SummaryFilters) => {
    if (
      Object.keys(newFilters).length === 0 ||
      Object.values(newFilters).every((v) => !v)
    ) {
      setFilters({});
      onPageReset();
      return;
    }

    setFilters((prev) => ({ ...prev, ...newFilters }));
    onPageReset();
  };

  return {
    filters,
    handleFilterChange,
    setFilters,
  };
};
