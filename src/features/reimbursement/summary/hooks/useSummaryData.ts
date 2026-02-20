import { useEffect, useMemo, useState } from "react";

import { useClaimsByEmployee } from "@/hooks/useReburismentSummary";
import { useUser } from "@/hooks/useUser";
import type {
  EmployeeListItem,
  SortDirection,
  SortField,
  SummaryFilters,
  SummaryRecord,
} from "../types/summary.types";
import {
  filterSummaryRecords,
  mapClaimsToSummaryRecords,
  sortSummaryRecords,
} from "../utils/summary.helpers";
import { DEFAULT_PAGE_SIZE } from "../constants/summary.constants";

export const useSummaryData = () => {
  const [filters, setFilters] = useState<SummaryFilters>({});
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<
    number | string | null
  >(null);

  const { data: userData, isLoading: isUserLoading } = useUser({
    is_all: true,
    isActive: 1,
  });

  const employeeList = useMemo<EmployeeListItem[]>(() => {
    if (!userData?.data?.employees) return [];

    return userData.data.employees.map((emp: any, index: number) => ({
      id: Number(emp.id ?? emp.employee_id ?? emp.employeeId ?? index + 1),
      employee: emp.name ?? emp.employee_name ?? emp.full_name ?? "",
      originalData: emp,
    }));
  }, [userData]);

  useEffect(() => {
    if (!selectedEmployeeId && employeeList.length > 0) {
      setSelectedEmployeeId(employeeList[0].id);
    }
  }, [employeeList, selectedEmployeeId]);

  const { data: claimsResponse, isLoading: isClaimsLoading } =
    useClaimsByEmployee(
      selectedEmployeeId ?? 0,
      {
        enabled: !!selectedEmployeeId,
      },
      {
        page: currentPage,
        page_size: itemsPerPage,
        date_filter: filters.date_filter,
        from_date: filters.from_date,
        to_date: filters.to_date,
      }
    );

  const records = useMemo<SummaryRecord[]>(() => {
    return mapClaimsToSummaryRecords(claimsResponse?.records);
  }, [claimsResponse]);

  const sortedRecords = useMemo(
    () => sortSummaryRecords(records, sortField, sortDirection),
    [records, sortField, sortDirection]
  );

  const filteredRecords = useMemo(
    () => filterSummaryRecords(sortedRecords, searchQuery),
    [sortedRecords, searchQuery]
  );

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;
  const currentRecords = filteredRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return {
    employeeList,
    isUserLoading,
    selectedEmployeeId,
    setSelectedEmployeeId,
    sortField,
    sortDirection,
    setSortField,
    setSortDirection,
    currentPage,
    itemsPerPage,
    setCurrentPage,
    setItemsPerPage,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    records: currentRecords,
    totalCount: filteredRecords.length,
    totalPages,
    isClaimsLoading,
    claimsRecords: records,
  };
};
