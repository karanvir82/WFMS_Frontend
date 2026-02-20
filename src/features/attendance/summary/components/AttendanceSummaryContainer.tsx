"use client";
import {
  AttendanceHref,
  attendanceLabel,
  SummarizeHref,
  SummarizeLabel,
} from "@/utils/breadCrumbsConstant";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAttendanceSummary,
  useEmployeeAttendanceCount,
} from "@/hooks/useSummary";
import { getAttendanceSummary } from "@/lib/api/summary/summaryApi";
import { useAttendanceSummaryFilters } from "@/features/attendance/summary/hooks/useAttendanceSummaryFilters";
import SummaryContent from "@/features/attendance/summary/components/SummaryContent";
import { useAttendanceSummaryAccess } from "@/features/attendance/summary/hooks/useAttendanceSummaryAccess";
import type { AttendanceSummaryContainerProps } from "@/features/attendance/summary/types/summary.types";

const AttendanceSummaryContainer: React.FC<AttendanceSummaryContainerProps> = ({
  accessProps,
}) => {
  useAttendanceSummaryAccess(accessProps);
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  const { filters, handleFilterChange } = useAttendanceSummaryFilters({
    onPageReset: () => setCurrentPage(1),
  });

  const { data, isLoading } = useAttendanceSummary({
    page: currentPage,
    limit: itemsPerPage,
    is_all: false,
    is_export: false,
    enabled: true,
    date_filter: filters.date_filter,
    from_date: filters.from_date,
    to_date: filters.to_date,
    keyword: filters.keyword,
  });

  const {
    data: employeeAttendanceData,
    isLoading: isEmployeeAttendanceLoading,
  } = useEmployeeAttendanceCount({
    date_filter: filters.date_filter,
    from_date: filters.from_date,
    to_date: filters.to_date,
    keyword: filters.keyword,
  });

  const totalPages = data?.data?.total_pages || 1;



  return (
    <div className=" bg-white dark:bg-gray-900 pb-1.5">
      <SummaryContent
        title={SummarizeLabel}
        breadcrumbs={[
          { label: attendanceLabel, href: AttendanceHref },
          { label: SummarizeLabel, href: SummarizeHref },
        ]}
        onNavigateAttendance={() => router.push("/admin/attendance")}
        fetchSummary={getAttendanceSummary}
        summaryData={data ?? null}
        isLoading={isLoading}
        employeeAttendanceData={employeeAttendanceData ?? null}
        isEmployeeAttendanceLoading={isEmployeeAttendanceLoading}
        onFilterChange={handleFilterChange}
        currentPage={currentPage}
        totalCount={data?.data?.total_records || 0}
        itemsPerPage={itemsPerPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onPageSizeChange={setItemsPerPage}
      />
    </div>
  );
};

export default AttendanceSummaryContainer;
