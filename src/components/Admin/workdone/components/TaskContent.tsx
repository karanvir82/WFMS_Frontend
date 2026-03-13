"use client";

import React, { useState, useMemo } from "react";
import { NumberFilterParamKeyTask, TaskItem, TasksContentProps } from "../types/workdone.types";
import { useTasks } from "@/hooks/useAssign";
import TasksTableSection from "./TaskTableSection";
import {
  defaultVisibleTaskColumns,
  NUMBER_FILTER_PARAM_MAP_Task,
  serializeNumberFilterValue,
  tasksColumns,
} from "../constants/workdone.constant";
import { useSite } from "@/hooks/useSite";
import { useProject } from "@/hooks/useProject";
import { usePurchaseOrders } from "@/hooks/usePO";
import { useUser } from "@/hooks/useUser";
import { useType } from "@/hooks/useType";
import { ColumnFilterValue, NumberFilterValue } from "@/types/filters";

const getMultiSelectFilterValue = (value?: ColumnFilterValue) => {
  if (Array.isArray(value) && value.length) {
    return value.join(",");
  }
  return undefined;
};

const TasksContent: React.FC<TasksContentProps> = ({
  date_filter,
  from_date,
  to_date,
}) => {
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
  const [columnFilters, setColumnFilters] = useState<
    Record<string, ColumnFilterValue>
  >({});
  const [siteFilterSearch, setSiteFilterSearch] = useState("");
  const [projectFilterSearch, setProjectFilterSearch] = useState("");
  const [poFilterSearch, setPoFilterSearch] = useState("");
  const [typeFilterSearch, setTypeFilterSearch] = useState("");
  const [employeeFilterSearch, setEmployeeFilterSearch] = useState("");
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const { data: sitesData, isLoading: isLoadingSites } = useSite({
    is_all: true,
    search: siteFilterSearch || undefined,
  });

  const sites = sitesData?.data?.sites;

  const siteFilterOptions = useMemo(() => {
    return (
      sites?.map((site: any) => ({
        label: site.site_id,
        value: String(site.id),
      })) || []
    );
  }, [sites]);

  const { data: projectData, isLoading: isLoadingProjects } = useProject({
    is_all: true,
    search: projectFilterSearch || undefined,
  });

  const projects = projectData?.data?.projects;

  const projectFilterOptions = useMemo(() => {
    return (
      projects?.map((project: any) => ({
        label: project.name,
        value: String(project.id),
      })) || []
    );
  }, [projects]);

  const { data: poData, isLoading: poLoading } = usePurchaseOrders({
    is_all: true,
    enabled: true,
    search: poFilterSearch || undefined,
  });

  const po = poData?.data?.purchase_orders;

    const poFilterOptions = useMemo(() => {
    return (
      po?.map((po: any) => ({
        label: po.po_number,
        value: String(po.id),
      })) || []
    );
  }, [po]);

    const { data: userData, isLoading: isUserLoading } = useUser({
      is_all: true,
      isActive: 1,
      search: employeeFilterSearch || undefined,
    });

     const user = userData?.data?.employees;

         const userFilterOptions = useMemo(() => {
    return (
      user?.map((user: any) => ({
        label: user?.name,
        value: String(user?.employee_id),
      })) || []
    );
  }, [user]);

  const { data: typedata } = useType(true, typeFilterSearch || undefined);
  const types=typedata?.data?.types

           const typesFilterOptions = useMemo(() => {
    return (
      types?.map((types: any) => ({
        label: types?.name,
        value: String(types?.id),
      })) || []
    );
  }, [types]);
    const numberFilterParams = useMemo(() => {
    const params: Partial<Record<NumberFilterParamKeyTask, string>> = {};

    (Object.keys(NUMBER_FILTER_PARAM_MAP_Task) as Array<
      keyof typeof NUMBER_FILTER_PARAM_MAP_Task
    >).forEach((columnKey) => {
      const filterKey = NUMBER_FILTER_PARAM_MAP_Task[columnKey];
      const rawValue = columnFilters[columnKey];

      if (rawValue && !Array.isArray(rawValue)) {
        const serialized = serializeNumberFilterValue(
          rawValue as NumberFilterValue,
        );

        if (serialized) {
          params[filterKey] = serialized;
        }
      }
    });

    return params;
  }, [columnFilters]);

  const dateFilterParams = useMemo(() => {
    const params: Record<string, string | undefined> = {
      start_date: undefined, // This is the API parameter name
    };
    
    // Use "startDate" which matches the accessorKey in your tasksColumns
    const startDateFilter = columnFilters.startDate;
    if (startDateFilter && !Array.isArray(startDateFilter) && 'date' in startDateFilter) {
      params.start_date = startDateFilter.date;
      console.log("Start date filter applied:", startDateFilter.date); // For debugging
    }

    return params;
  }, [columnFilters]);
  // API CALL
  const { data, isLoading } = useTasks({
    page: currentPage,
    page_size: itemsPerPage,
    from_date: from_date,
    to_date: to_date,
    date_filter: date_filter,
    project_id: getMultiSelectFilterValue(columnFilters.project),
    employee_id: getMultiSelectFilterValue(columnFilters.employee),
    type_id: getMultiSelectFilterValue(columnFilters.typeDisplay),
    site_id: getMultiSelectFilterValue(columnFilters.siteId),
    po_id: getMultiSelectFilterValue(columnFilters.poNumber),
    status
      : getMultiSelectFilterValue(columnFilters.mainTypeStatus),
        ...numberFilterParams,
        ...(dateFilterParams.start_date && { start_date: dateFilterParams.start_date }),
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
  const paginatedData =sortedData

  // SORT HANDLER
  const handleSort = (field: string) => {
    if (sortField === field)
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    else {
      setSortField(field);
      setSortDirection("asc");
    }
  };
  const allColumns = useMemo(() => {
    return tasksColumns.map((col) => {
      if (col.accessorKey === "siteId") {
        return {
          ...col,
          filterOption: siteFilterOptions,
          filterSearch: setSiteFilterSearch,
        };
      }

      if (col.accessorKey === "project") {
        return {
          ...col,
          filterOption: projectFilterOptions,
          filterSearch: setProjectFilterSearch,
        };
      }
        if (col.accessorKey === "poNumber") {
        return {
          ...col,
          filterOption: poFilterOptions,
          filterSearch: setPoFilterSearch,
        };
      }
        if (col.accessorKey === "employee") {
        return {
          ...col,
          filterOption: userFilterOptions,
          filterSearch: setEmployeeFilterSearch,
        };
        
        
      }
        if (col.accessorKey === "typeDisplay") {
        return {
          ...col,
          filterOption: typesFilterOptions,
          filterSearch: setTypeFilterSearch,
        };
        
        
      }
      return col;
    });
  }, [siteFilterOptions, projectFilterOptions,poFilterOptions,userFilterOptions,typesFilterOptions]);

  // FILTER VISIBLE COLUMNS
  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string),
    );
  }, [visibleColumns, allColumns]);

  return (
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
      allColumns={allColumns}
      isLoading={isLoading}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
    />
  );
};

export default TasksContent;
