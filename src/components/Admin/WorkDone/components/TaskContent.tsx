"use client";

import React, { useState, useMemo } from "react";
import { TaskItem, TasksContentProps } from "../types/workdone.types";
import { useTasks } from "@/hooks/useAssign";
import TasksTableSection from "./TaskTableSection";
import {
  defaultVisibleTaskColumns,
  tasksColumns,
} from "../constants/workdone.constant";

const TasksContent: React.FC<TasksContentProps> = ({  date_filter, 
  from_date, 
  to_date }) => {
  // TAB STATE


  // SEARCH
  const [searchQuery, setSearchQuery] = useState("");

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // SORT
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // COLUMN CUSTOMIZE
  const [visibleColumns, setVisibleColumns] = useState(
    defaultVisibleTaskColumns,
  );

  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  // API CALL
  const { data, isLoading } = useTasks({
    page: currentPage,
    page_size: itemsPerPage,
    from_date:from_date,
    to_date:to_date,
    date_filter:date_filter,

  });

  // RAW DATA
  const apiData: TaskItem[] = data?.records || [];

  const sortedData = useMemo(() => {
    if (!sortField) return apiData;

    return [...apiData].sort((a, b) => {
      const aVal = a[sortField as keyof TaskItem];
      const bVal = b[sortField as keyof TaskItem];

      // ✅ NUMBER SORT
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
      }

      // ✅ STRING SORT
      return sortDirection === "asc"
        ? String(aVal ?? "").localeCompare(String(bVal ?? ""))
        : String(bVal ?? "").localeCompare(String(aVal ?? ""));
    });
  }, [apiData, sortField, sortDirection]);

  // PAGINATION
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    return sortedData.slice(start, end);
  }, [sortedData, currentPage, itemsPerPage]);

  // SORT HANDLER
  const handleSort = (field: string) => {
    if (sortField === field)
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // FILTER VISIBLE COLUMNS
  const columns = useMemo(() => {
    return tasksColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey),
    );
  }, [visibleColumns]);

  return (
    <div className="bg-white dark:bg-gray-900 pb-1.5">
      <TasksTableSection
        data={paginatedData}
        columns={columns}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pagination={{
          currentPage,
          totalCount: data?.totalCount || 0,
          totalPages: data?.totalPages || 0,
          pageSize: itemsPerPage,

          onPageChange: setCurrentPage,
          onPageSizeChange: setItemsPerPage,
        }}
        isCustomizeOpen={isCustomizeOpen}
        setIsCustomizeOpen={setIsCustomizeOpen}
        visibleColumns={visibleColumns}
        setVisibleColumns={setVisibleColumns}
        allColumns={tasksColumns}
        isLoading={isLoading}
      />
    </div>
  );
};

export default TasksContent;
