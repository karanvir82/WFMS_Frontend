import { useMemo, useState, useEffect } from "react";
import { WccTableItem } from "../types/wcc.types";
import { transformWccData } from "../utils/helper";
import { UseWccTableParams } from "../constants/wcc.constant";



export const useWccTable = ({
  rawData,
  initialPage = 1,
  initialPageSize = 20,
  initialSortField = "date",
  initialSortDirection = "asc",
  activeTab,
}: UseWccTableParams) => {
  const tableData: WccTableItem[] = useMemo(() => {
    return transformWccData(rawData?.records || []);
  }, [rawData]);

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(initialPageSize);
  const [sortField, setSortField] = useState<keyof WccTableItem>(
    initialSortField as keyof WccTableItem,
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    initialSortDirection,
  );

  const filteredByTab = useMemo(() => {
    if (activeTab === "Pending") return tableData;
    if (activeTab === "Completed")
      return tableData.filter((item) => item.wcc_status === "COMPLETED");
    return tableData;
  }, [tableData, activeTab]);

  const sortedData = useMemo(() => {
    const data = [...filteredByTab];

    data.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (!aVal) return 1;
      if (!bVal) return -1;

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return data;
  }, [filteredByTab, sortField, sortDirection]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, itemsPerPage]);

  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  useEffect(() => {
    setSelectedRows([]);
  }, [activeTab]);

  const selectableRowIds = useMemo(() => {
    return sortedData
      .filter((row) => row.wcc_status === "READY_FOR_SUBMISSION"||row.wcc_status==="COMPLETED")
      .map((row) => row.id);
  }, [sortedData]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedRows(selectableRowIds);
    else setSelectedRows([]);
  };

  const handleRowSelect = (id: string | number) => {
    const numericId = Number(id);
    setSelectedRows((prev) =>
      prev.includes(numericId)
        ? prev.filter((rowId) => rowId !== numericId)
        : [...prev, numericId],
    );
  };

  const handleSort = (field: string) => {
    const key = field as keyof WccTableItem;
    if (sortField === key) setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  return {
    paginatedData,
    sortField,
    sortDirection,
    handleSort,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    selectedRows,
    handleRowSelect,
    handleSelectAll,
    isRowSelectable: (row: WccTableItem) => row.wcc_status === "READY_FOR_SUBMISSION"||row.wcc_status==="COMPLETED",
  };
};

export default useWccTable;
