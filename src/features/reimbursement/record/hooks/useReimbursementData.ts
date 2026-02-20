import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getClaims } from "@/lib/api/reimbursement/reimbursementListApi";
import type {
  ClaimParams,
  ReimbursementFilters,
  SortDirection,
  SortField,
} from "../types/reimbursement.types";
import { filterRecords, mapClaimsResponse, sortRecords } from "../utils/reimbursement.helpers";

export const useReimbursementData = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filters, setFilters] = useState<ReimbursementFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const params = useMemo<ClaimParams>(
    () => ({
      page: currentPage,
      page_size: itemsPerPage,
      date_filter: filters.date_filter,
      from_date: filters.from_date,
      to_date: filters.to_date,
    }),
    [currentPage, itemsPerPage, filters.date_filter, filters.from_date, filters.to_date]
  );

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["claims", params],
    queryFn: async () => {
      const response = await getClaims(params);
      return mapClaimsResponse(response.data);
    },
    refetchOnWindowFocus: false,
    retry: false,
  });

  const records = data?.records || [];

  const sortedRecords = useMemo(
    () => sortRecords(records, sortField, sortDirection),
    [records, sortField, sortDirection]
  );

  const filteredRecords = useMemo(
    () => filterRecords(sortedRecords, searchQuery),
    [sortedRecords, searchQuery]
  );

  return {
    records,
    filteredRecords,
    isLoading,
    refetch,
    currentPage,
    itemsPerPage,
    totalCount: data?.totalCount || 0,
    totalPages: data?.totalPages || 0,
    setCurrentPage,
    setItemsPerPage,
    filters,
    setFilters,
    searchQuery,
    setSearchQuery,
    sortField,
    sortDirection,
    setSortField,
    setSortDirection,
  };
};
