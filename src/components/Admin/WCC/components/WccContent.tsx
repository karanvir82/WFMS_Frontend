"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";

import { useRouter } from "next/navigation";
import { WccRecord } from "../types/wcc.types";
import {
  defaultVisibleColumns,
  mockData,
  wccColumns,
  wccTabs,
} from "../constants/wcc.constant";
import WccHeader from "./WccHeader";
import WccTableSection from "./WccTable";

const WccContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("Pending");
  const [searchQuery, setSearchQuery] = useState("");

  const [filters, setFilters] = useState<any>({});

  const tabs = wccTabs;
  const isSelectionEnabled = activeTab === "Pending";

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortField, setSortField] = useState<keyof WccRecord>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);
  const router = useRouter();
  const [columnFilters, setColumnFilters] = useState<Record<string, any[]>>({});

  const filteredByTab = useMemo(() => {
    return mockData.filter((item) =>
      activeTab === "Pending"
        ? item.status !== "Accepted"
        : item.status === "Accepted",
    );
  }, [activeTab]);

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

  const handleSort = (field: string) => {
    const key = field as keyof WccRecord;

    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const selectableRowIds = useMemo(() => {
    return sortedData
      .filter((row) => row.status === "Ready for Submission")
      .map((row) => row.id);
  }, [sortedData]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(selectableRowIds);
    } else {
      setSelectedRows([]);
    }
  };
  const handleRowSelect = (id: string | number) => {
    const numericId = Number(id);

    setSelectedRows((prev) =>
      prev.includes(numericId)
        ? prev.filter((rowId) => rowId !== numericId)
        : [...prev, numericId],
    );
  };

  const allColumns = wccColumns;

  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string),
    );
  }, [visibleColumns]);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, itemsPerPage]);

  const RowClickHandler = () => {
    router.push("/admin/workdone");
  };

  useEffect(() => {
    setSelectedRows([]);
  }, [activeTab]);

  return (
    <div className="bg-white font-inter dark:bg-gray-900 pb-1.5  relative">
      <WccHeader
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setSearchQuery(newFilters.keyword || "");
        }}
      />
      <WccTableSection
        tabs={wccTabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        data={paginatedData}
        columns={columns}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pagination={{
          currentPage,
          totalCount: sortedData.length,
          pageSize: itemsPerPage,
          totalPages: Math.ceil(sortedData.length / itemsPerPage),
          onPageChange: setCurrentPage,
          onPageSizeChange: setItemsPerPage,
        }}
        isCustomizeOpen={showColumnModal}
        setIsCustomizeOpen={setShowColumnModal}
        allColumns={wccColumns}
        visibleColumns={visibleColumns}
        setVisibleColumns={setVisibleColumns}
        selectedRows={selectedRows}
        handleRowSelect={handleRowSelect}
        handleSelectAll={handleSelectAll}
        isRowSelectable={(row) => row.status === "Ready for Submission"}
        onRowClick={RowClickHandler}
      />
    </div>
  );
};
export default WccContent;
