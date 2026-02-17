"use client";

import React, { useState, useMemo } from "react";


import WorkDoneHeader from "./WorkdoneHeader";
import { WorkDoneItem } from "../types/workdone.types";
import WorkDoneTableSection from "./WorkdoneTable";
import { defaultVisibleColumns, mockWorkDoneData, workdoneColumns, workdoneTabs } from "../constants/workdone.constant";

const WorkDoneContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("All Sites");
  const [searchQuery, setSearchQuery] = useState("");

  const [filters, setFilters] = useState<any>({});

  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Column customization state
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  const [checkedRows, setCheckedRows] = useState<Set<string | number>>(
    new Set(),
  );
    const [selectedRows, setSelectedRows] = useState<(string | number)[]>([]);

  const handleCheckboxChange = (id: string | number) => {
    const newSet = new Set(checkedRows);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setCheckedRows(newSet);
  };
const handleRowSelect = (id: string | number) => {

  const row = paginatedData.find(r => r.id === id);

  if (!row || row.status !== "Completed") return;

  setSelectedRows(prev =>
    prev.includes(id)
      ? prev.filter(rowId => rowId !== id)
      : [...prev, id]
  );

};

const handleSelectAll = (checked: boolean) => {

  if (checked) {

    const selectableIds = paginatedData
      .filter(row => row.status === "Completed")
      .map(row => row.id);

    setSelectedRows(selectableIds);

  }

  else {

    setSelectedRows([]);

  }

};



  const isRowSelectable = (row: WorkDoneItem) => {
    // Define your logic for which rows can be selected
    // For example, only rows with status "Pending" can be selected
    return row.status === "Completed";
  };

  // Column filtering state
  const [columnFilters, setColumnFilters] = useState<Record<string, any[]>>({});

  const tabs = workdoneTabs;

  const allColumns = workdoneColumns;

  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);

  // Filter visible columns
  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string),
    );
  }, [visibleColumns]);

  // Filter data based on active tab
  const tabFilteredData = useMemo(() => {
    let data = [...mockWorkDoneData];

    // Apply tab filtering
    if (activeTab === "Completed") {
      data = data.filter((item) => item.status === "Completed");
    } else if (activeTab === "Pending") {
      data = data.filter((item) => item.status === "Pending");
    }
    // Add other tab filters as needed

    return data;
  }, [activeTab]);

  // Filter data based on column filters
  const columnFilteredData = useMemo(() => {
    let data = [...tabFilteredData];

    // Apply column filters
    Object.entries(columnFilters).forEach(([field, filterValues]) => {
      if (filterValues.length > 0) {
        data = data.filter((item) => {
          const value = item[field as keyof WorkDoneItem];
          return filterValues.includes(value);
        });
      }
    });

    return data;
  }, [tabFilteredData, columnFilters]);

  // Sort filtered data
  const sortedData = useMemo(() => {
    if (!sortField) return columnFilteredData;

    return [...columnFilteredData].sort((a, b) => {
      const valueA = a[sortField as keyof WorkDoneItem] ?? "";
      const valueB = b[sortField as keyof WorkDoneItem] ?? "";

      if (typeof valueA === "number" && typeof valueB === "number") {
        return sortDirection === "asc" ? valueA - valueB : valueB - valueA;
      }

      return sortDirection === "asc"
        ? String(valueA).localeCompare(String(valueB))
        : String(valueB).localeCompare(String(valueA));
    });
  }, [sortField, sortDirection, columnFilteredData]);

  // Paginate data
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, itemsPerPage]);

  // Handle column filter change
  const handleColumnFilter = (field: string, values: any[]) => {
    setColumnFilters((prev) => ({
      ...prev,
      [field]: values,
    }));
    // Reset to first page when filtering
    setCurrentPage(1);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const handleTabChange = (tabId: string | number) => {
    setActiveTab(tabId);
    setCurrentPage(1);
  };
const selectableIdsOnPage = useMemo(() => {

  return paginatedData
    .filter(row => row.status === "Completed")
    .map(row => row.id);

}, [paginatedData]);
  return (
    <div className="bg-white dark:bg-gray-900 font-inter pb-1.5 relative">
      <WorkDoneHeader
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setSearchQuery(newFilters.keyword || "");
        }}
      />

      <WorkDoneTableSection
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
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
        isCustomizeOpen={isCustomizeOpen}
        setIsCustomizeOpen={setIsCustomizeOpen}
        allColumns={allColumns}
        visibleColumns={visibleColumns}
        setVisibleColumns={setVisibleColumns}
        checkedRows={checkedRows}
        handleCheckboxChange={handleCheckboxChange}
          selectedRows={selectedRows}
        handleRowSelect={handleRowSelect}
        handleSelectAll={handleSelectAll}
        isRowSelectable={isRowSelectable}
      />
    </div>
  );
};

export default WorkDoneContent;
