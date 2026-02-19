import { useMemo, useState, useEffect } from "react";
import { WccTableItem } from "../types/wcc.types";
import { transformWccData } from "../utils/helper";
import { UseWccTableParams } from "../constants/wcc.constant";
export const useWccTable = ({
  rawData,
  initialSortField = "date",
  initialSortDirection = "asc",
  activeTab,
}: UseWccTableParams) => {
  
  const tableData: WccTableItem[] = useMemo(() => {
  return transformWccData(rawData?.records || []);
  }, [rawData]);

  const [sortField, setSortField] = useState<keyof WccTableItem>(
    initialSortField as keyof WccTableItem
  );

  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    initialSortDirection
  );

  const filteredByTab = useMemo(() => {
    if (activeTab === "Completed")
      return tableData.filter(
        (item) => item.wcc_status === "COMPLETED"
     );
    return tableData;

  }, [tableData, activeTab]);

  const sortedData = useMemo(() => {
    const data = [...filteredByTab];
    data.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (!aVal) return 1;
      if (!bVal) return -1;

      if (aVal < bVal)
        return sortDirection === "asc" ? -1 : 1;

      if (aVal > bVal)
        return sortDirection === "asc" ? 1 : -1;
      return 0;

    });
    return data;

  }, [filteredByTab, sortField, sortDirection]);

  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  useEffect(() => {
    setSelectedRows([]);
  }, [activeTab]);

  const selectableRowIds = useMemo(() => {
    return sortedData
      .filter(
        (row) =>
          row.wcc_status === "READY_FOR_SUBMISSION" || row.wcc_status === "COMPLETED"
      )

      .map((row) => row.id);

  }, [sortedData]);

  const handleSelectAll = (checked: boolean) => {
    if (checked)
      setSelectedRows(selectableRowIds);
    else
      setSelectedRows([]);

  };

  const handleRowSelect = (
    id: string | number
  ) => {
    const numericId = Number(id);

    setSelectedRows((prev) =>
      prev.includes(numericId)
        ? prev.filter(
            (rowId) => rowId !== numericId
          )

        : [...prev, numericId]
    );
  };

  const handleSort = (field: string) => {
    const key = field as keyof WccTableItem;

    if (sortField === key)
      setSortDirection((d) =>
        d === "asc" ? "desc" : "asc"
      );

    else {
      setSortField(key);
      setSortDirection("asc");
    }

  };



  return {
    paginatedData: sortedData,
    sortField,
    sortDirection,
    handleSort,
    selectedRows,
    handleRowSelect,
    handleSelectAll,
    isRowSelectable: (
      row: WccTableItem
    ) =>
      row.wcc_status ===
        "READY_FOR_SUBMISSION" ||
      row.wcc_status === "COMPLETED",
  };
};

export default useWccTable;
