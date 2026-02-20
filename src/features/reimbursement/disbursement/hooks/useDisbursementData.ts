import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getDisbursementList } from "@/lib/api/disbursement/disbursementApi";
import type {
  DisbursementFilters,
  DisbursementParams,
  SortDirection,
  SortField,
} from "../types/disbursement.types";
import { buildDisbursementPayload, filterRecords, sortRecords } from "../utils/disbursement.helpers";

export const useDisbursementData = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filters, setFilters] = useState<DisbursementFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("employee_name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const params = useMemo<DisbursementParams>(
    () => ({
      page: currentPage,
      page_size: itemsPerPage,
      date_filter: filters.date_filter,
      from_date: filters.from_date,
      to_date: filters.to_date,
    }),
    [currentPage, itemsPerPage, filters.date_filter, filters.from_date, filters.to_date]
  );

  const { data, isLoading } = useQuery({
    queryKey: ["disbursementList", params],
    queryFn: async () => {
      const response = await getDisbursementList(params);
      return buildDisbursementPayload(response.data);
    },
    refetchOnWindowFocus: false,
    retry: false,
  });

  const records = data?.records || [];

  const processedRecords = useMemo(() => {
    const filtered = filterRecords(records, searchQuery);
    return sortRecords(filtered, sortField, sortDirection);
  }, [records, searchQuery, sortField, sortDirection]);

  return {
    records: processedRecords,
    isLoading,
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
    setSortField,
    sortDirection,
    setSortDirection,
  };
};
