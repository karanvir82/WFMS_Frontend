"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  useSubmitWorkDone,
  useWdSubmissionAction,
  useWdSubmissionRevert,
  useWorkDone,
} from "../hooks/useWorkdone";
import {
  NumberFilterParamKey,
  WDSubmissionLockAssignment,
  WDSubmissionLockPayload,
  WorkDoneFilters,
  WorkDoneItem,
} from "../types/workdone.types";
import { transformApiResponseToWorkDoneItems } from "../utils/helper";
import {
  defaultVisibleColumns,
  getMultiSelectFilterValue,
  NUMBER_FILTER_PARAM_MAP,
  serializeNumberFilterValue,
  SUMMARY_ITEMS,
 
  workdoneColumns,
  workdoneTabs,
} from "../constants/workdone.constant";
import WorkDoneTableSection from "./WorkdoneTable";
import WorkDoneHeader from "./WorkdoneHeader";
import { useCircle } from "@/hooks/useCircle";
import { useSite } from "@/hooks/useSite";
import { useProject } from "@/hooks/useProject";

import { useAuthSession } from "@/hooks/useAuthSession";
import { ops, pm } from "@/utils/constants";
import { useReportedTo } from "@/hooks/useUser";
import { usePurchaseOrders } from "@/hooks/usePO";
import { ColumnFilterValue, NumberFilterValue } from "@/types/filters";

const WorkDoneContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("All Sites");
  const [searchQuery, setSearchQuery] = useState("");

  // Column filtering state
  const [columnFilters, setColumnFilters] = useState<
    Record<string, ColumnFilterValue>
  >({});
  const [siteFilterSearch, setSiteFilterSearch] = useState("");
  const [circleFilterSearch, setCircleFilterSearch] = useState("");
  const [projectFilterSearch, setProjectFilterSearch] = useState("");
  const[reportedToFilterSearch,setReportedToFilterSearch]=useState("");

  const [poFilterSearch, setPoFilterSearch] = useState("");
  const [filters, setFilters] = useState<any>({});

  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Column customization state
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  const [checkedRows, setCheckedRows] = useState<
    { work_site_id: number; work_assignment_id: number }[]
  >([]);
    const { token, userInfo, status: sessionStatus } = useAuthSession();
      const userRole = userInfo.role || "";
   const isPM = userRole === pm || userRole === "PM";
     const isDH = userRole === ops || userRole === "OOPS" || userRole === "DH";

  const viewType =
    activeTab === "Work Done Submission" ||
    activeTab === "All Tasks" ||
    activeTab === "All Sites"
      ? undefined
      : activeTab?.toLowerCase();
  const [selectedRows, setSelectedRows] = useState<(string | number)[]>([]);
  const { data: circlesData, isLoading: isLoadingCircless } = useCircle({
    is_all: true,
    search: circleFilterSearch || undefined,
  });

  const circles = circlesData?.data?.circles;

  const { data: sitesData, isLoading: isLoadingSites } = useSite({
    is_all: true,
    search: siteFilterSearch || undefined,
  });

  const sites = sitesData?.data?.sites;

  const { data: projectData, isLoading: isLoadingProjects } = useProject({
    is_all: true,
    search: projectFilterSearch || undefined,
  });

  const projects = projectData?.data?.projects;

  const circleFilterOptions = useMemo(() => {
    return (
      circles?.map((circle: any) => ({
        label: String(circle.code),
        value: String(circle.id),
      })) || []
    );
  }, [circles]);

  const siteFilterOptions = useMemo(() => {
    return (
      sites?.map((site: any) => ({
        label: site.site_id,
        value: String(site.id),
      })) || []
    );
  }, [sites]);

  const projectFilterOptions = useMemo(() => {
    return (
      projects?.map((project: any) => ({
        label: project.name,
        value: String(project.id),
      })) || []
    );
  }, [projects]);
 const {
    data: reportedData,
    isLoading: reportedToLoading,
    

  } = useReportedTo(sessionStatus === "authenticated", reportedToFilterSearch || undefined
   
  );



  // 🟦 Memoized reported-to options
  const reportedToOptions = useMemo(() => {
    if (!reportedData?.data) return [];
    return reportedData.data.map((employee: any) => ({
      value: employee.id.toString(),
      label: `${employee.name}`,
    }));
  }, [reportedData]);

  const numberFilterParams = useMemo(() => {
    const params: Partial<Record<NumberFilterParamKey, string>> = {};

    (Object.keys(NUMBER_FILTER_PARAM_MAP) as Array<
      keyof typeof NUMBER_FILTER_PARAM_MAP
    >).forEach((columnKey) => {
      const filterKey = NUMBER_FILTER_PARAM_MAP[columnKey];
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

  // Extract date filter values from column filters
  const dateFilterParams = useMemo(() => {
const params: Record<string, string | undefined> = {
  start_date: undefined,
  end_date: undefined,
};

    // Handle start_date column filter
    const startDateFilter = columnFilters.start_date;
    if (startDateFilter && !Array.isArray(startDateFilter) && 'date' in startDateFilter) {
      params.start_date = startDateFilter.date;
    }

    // Handle end_date column filter
    const endDateFilter = columnFilters.end_date;
    if (endDateFilter && !Array.isArray(endDateFilter) && 'date' in endDateFilter) {
      params.end_date = endDateFilter.date;
    }

    return params;
  }, [columnFilters]);

  const {
    data: workData,
    isLoading: isWorkdataLoading,
    error,
  } = useWorkDone(
    {
      page: currentPage,
      page_size: itemsPerPage,
      date_filter: filters?.date_filter,
      from_date: filters?.from_date,
      to_date: filters?.to_date,
      // circle: columnFilters.circle ?? undefined,
    site_id: getMultiSelectFilterValue(columnFilters.site_id),

    project_id: getMultiSelectFilterValue(columnFilters.project),
      view_type: viewType ?? null,
    assigned_by: getMultiSelectFilterValue(columnFilters.pm_name),
    circle_id: getMultiSelectFilterValue(columnFilters.circle),
    status: getMultiSelectFilterValue(columnFilters.status),
    po_id: getMultiSelectFilterValue(columnFilters.po_number),
    ...numberFilterParams,
   ...(dateFilterParams.start_date && { start_date: dateFilterParams.start_date }),
...(dateFilterParams.end_date && { end_date: dateFilterParams.end_date}), },

    activeTab === "Work Done Submission",
  );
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
  const apiData: WorkDoneItem[] = useMemo(() => {
    if (!workData?.data?.records) return [];
    return transformApiResponseToWorkDoneItems(workData.data.records);
  }, [workData]);

  const summaryData = useMemo(() => {
    if (!workData?.data) return undefined;
    return {
      total_wd_this_month: workData.data.total_wd_this_month,
      wd_today: workData.data.wd_today,
      active_resources: workData.data.active_resources,
      active_site_today: workData.data.active_site_today,
      total_cost: workData.data.total_cost,
    };
  }, [workData]);

  // Prepare summary items array for SummarySection (use API values when available)
// Prepare summary items array for SummarySection with breakdown data
const summaryItems = useMemo(() => {
  if (!summaryData) return undefined;

  return SUMMARY_ITEMS.map((item, idx) => {
    const copy = { ...item } as any;
    
    if (idx === 0) { // Total Work Done this Month
      const data = summaryData.total_wd_this_month;
      if (typeof data === 'object' && data !== null) {
          const completed = Number((data as any).completed_sites_work_done ?? 0);
          const submitted = Number((data as any).submitted_sites_work_done ?? 0);
          const total = completed + submitted;
          copy.count = `₹ ${Number(total).toLocaleString()}`;
          copy.breakdown = {
            completed: `₹ ${completed.toLocaleString()}`,
            submitted: `₹ ${submitted.toLocaleString()}`,
          };
        } else if (typeof data === 'number') {
          copy.count = `₹ ${Number(data).toLocaleString()}`;
        }
    } 
    else if (idx === 1) { // Work-Done Today
      const data = summaryData.wd_today;
      if (typeof data === 'object' && data !== null) {
        const completed = Number((data as any).completed_sites_work_done ?? 0);
        const submitted = Number((data as any).submitted_sites_work_done ?? 0);
        const total = completed + submitted;
        copy.count = `₹ ${Number(total).toLocaleString()}`;
        copy.breakdown = {
          completed: `₹ ${completed.toLocaleString()}`,
          submitted: `₹ ${submitted.toLocaleString()}`,
        };
      } else if (typeof data === 'number') {
        copy.count = `₹ ${Number(data).toLocaleString()}`;
      }
    } 
    else if (idx === 2) { // Active Resources
      copy.count = summaryData.active_resources ?? 0;
    } 
    else if (idx === 3) { // Active Sites Today
      copy.count = summaryData.active_site_today ?? 0;
    } 
    else if (idx === 4) { // Total Cost
      const data = summaryData.total_cost;
      if (typeof data === 'object' && data !== null) {
        const completed = Number((data as any).completed_sites_total_cost ?? 0);
        const submitted = Number((data as any).submitted_sites_total_cost ?? 0);
        const total = completed + submitted;
        copy.count = `₹ ${Number(total).toLocaleString()}`;
        copy.breakdown = {
          completed: `₹ ${completed.toLocaleString()}`,
          submitted: `₹ ${submitted.toLocaleString()}`,
        };
      } else if (typeof data === 'number') {
        copy.count = `₹ ${Number(data).toLocaleString()}`;
      }
    }
    
    return copy;
  });
}, [summaryData]);

  const handleCheckboxChange = (
    workSiteId: number,
    workAssignmentId: number,
    checked: boolean,
  ) => {
    setCheckedRows((prev) => {
      if (checked) {
        return [
          ...prev,
          {
            work_site_id: workSiteId,
            work_assignment_id: workAssignmentId,
          },
        ];
      }

      return prev.filter(
        (item) => item.work_assignment_id !== workAssignmentId,
      );
    });
  };

  const handleRowSelect = (id: string | number) => {
    const row = paginatedData.find((r) => r.id === id);

    if (!row || row.status !== "IN PROGRESS") return;

    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id],
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const selectableIds = paginatedData
        .filter((row) => row.status === "IN PROGRESS")
        .map((row) => row.id);

      setSelectedRows(selectableIds);
    } else {
      setSelectedRows([]);
    }
  };

  const isRowSelectable = (row: WorkDoneItem) => {
    return row.status === "IN PROGRESS";
  };

  const tabs = workdoneTabs;

  const allColumns = useMemo(() => {
    return workdoneColumns.map((col) => {
      if (col.accessorKey === "circle") {
        return {
          ...col,
          filterOption: circleFilterOptions,
          filterSearch: setCircleFilterSearch,
        };
      }

      if (col.accessorKey === "site_id") {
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
         if (col.accessorKey === "po_number") {
        return {
          ...col,
          filterOption: poFilterOptions,
          filterSearch: setPoFilterSearch,
        };
      }
      if(col.accessorKey==="pm_name"){
        return{
          ...col,
          filterOption:reportedToOptions,
          filterSearch:setReportedToFilterSearch,
        }
      }

      return col;
    });
  }, [circleFilterOptions, siteFilterOptions, projectFilterOptions,reportedToOptions,poFilterOptions]);

  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);

  // Filter visible columns
  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string),
    );
  }, [visibleColumns, allColumns]);

  const { mutate: submitWorkDone, isPending } = useSubmitWorkDone();
  const { mutate: wdLock, isPending: isWdLockPending } =
    useWdSubmissionAction();

  const { mutate: wdRevert, isPending: isWdRevertPending } =
    useWdSubmissionRevert();

 const handleSubmit = () => {
  if (checkedRows.length === 0) return;

  const payload = checkedRows.map((item) => ({
    work_assignment_id: item.work_assignment_id,
  }));

  submitWorkDone(payload, {
    onSuccess: () => {
      setCheckedRows([]);
    },
  });
};
  const handleCancel = () => {
    setSelectedRows([]);
  };

  const sortedData = useMemo(() => {
    if (!sortField) return apiData;

    return [...apiData].sort((a, b) => {
      const valueA = a[sortField as keyof WorkDoneItem] ?? "";
      const valueB = b[sortField as keyof WorkDoneItem] ?? "";

      if (typeof valueA === "number" && typeof valueB === "number") {
        return sortDirection === "asc" ? valueA - valueB : valueB - valueA;
      }

      return sortDirection === "asc"
        ? String(valueA).localeCompare(String(valueB))
        : String(valueB).localeCompare(String(valueA));
    });
  }, [sortField, sortDirection, apiData]);

  const paginatedData = sortedData;

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setCurrentPage(1);
  };


const handleSubmitRow = () => {
  if (!selectedRows.length) return;

  const payload: WDSubmissionLockPayload = selectedRows.map((siteId) => {
    const site = apiData.find(
      (item) => item.id === siteId
    );

    if (!site) return null;

    const assignments: WDSubmissionLockAssignment[] = [];

  site.work_types?.forEach((type) => {
  type.activities?.forEach((activity) => {
    if (
      activity.work_assignment_id &&
      activity.wd_status === "IN PROGRESS"
    ) {
      assignments.push({
        id: activity.work_assignment_id,
      });
    }
  });
});

    return {
      work_site_id: Number(siteId),
      work_assignment_id: assignments,
    };
  }).filter(Boolean) as WDSubmissionLockPayload;

  if (!payload.length) return;

  wdLock(payload, {
    onSuccess: () => {
      setSelectedRows([]);
    },
  });
};
const  handleCancelExpanded=()=>{
 setCheckedRows([]);

}
const handleRevertCheckbox = () => {
  if (checkedRows.length === 0) return;

  const grouped: Record<number, WDSubmissionLockAssignment[]> = {};

  checkedRows.forEach(({ work_site_id, work_assignment_id }) => {
    if (!grouped[work_site_id]) {
      grouped[work_site_id] = [];
    }

    grouped[work_site_id].push({
      id: work_assignment_id,
    });
  });

  const siteIds = Object.keys(grouped);

  if (siteIds.length !== 1) {
    // Revert should happen per site (based on your API type)
    console.warn("Revert supports only one site at a time");
    return;
  }

  const siteId = Number(siteIds[0]);

  const payload = {
    work_site_id: siteId,
    work_assignment_id: grouped[siteId],
  };

  wdRevert(payload, {
    onSuccess: () => {
      setCheckedRows([]);
    },
  });
};
  useEffect(() => {
    setSelectedRows([]);
    setCheckedRows([]);
  }, [activeTab]);

  return (
    <div className="bg-white dark:bg-gray-900 font-inter pb-1.5 relative">
      <WorkDoneHeader
   filters={filters} 
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setSearchQuery(newFilters.keyword || "");
        }}
        summaryItems={summaryItems}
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
          totalCount: workData?.data?.total_records ?? 0,
          totalPages: workData?.data?.total_pages ?? 0,
          pageSize: itemsPerPage,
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
        onSubmit={handleSubmit}
        isSubmitting={isPending}
        isLoading={isWorkdataLoading}
        handleCancel={handleCancel}
        onRowSubmit={handleSubmitRow}
        rowSubmitting={isWdLockPending}
        onRevert={handleRevertCheckbox}
        reverting={isWdRevertPending}
        date_filter={filters?.date_filter}
        from_date={filters?.from_date}
        to_date={filters?.to_date}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        handleCancelExpanded={handleCancelExpanded}
        isPM ={isPM}
        isDH={isDH}
      />
    </div>
  );
};

export default WorkDoneContent;
