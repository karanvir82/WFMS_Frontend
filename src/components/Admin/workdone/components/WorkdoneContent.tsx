"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSubmitWorkDone, useWdSubmissionAction, useWorkDone } from "../hooks/useWorkdone";
import { WDSubmissionLockAssignment, WDSubmissionLockPayload, WorkDoneItem } from "../types/workdone.types";
import { transformApiResponseToWorkDoneItems } from "../utils/helper";
import { defaultVisibleColumns, SUMMARY_ITEMS, workdoneColumns, workdoneTabs } from "../constants/workdone.constant";
import WorkDoneTableSection from "./WorkdoneTable";
import WorkDoneHeader from "./WorkdoneHeader";

// import WorkDoneHeader from "./WorkdoneHeader";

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

const [checkedRows, setCheckedRows] = useState<
  { work_site_id: number; work_assignment_id: number }[]
>([]);


  const [selectedRows, setSelectedRows] = useState<(string | number)[]>([]);

  const {
    data: workData,
    isLoading: isWorkdataLoading,
    error,
  } = useWorkDone({
    page: currentPage,
    limit: itemsPerPage,
    isSubmission: activeTab === "Work Done Submission",
  });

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
  const summaryItems = useMemo(() => {
    if (!summaryData) return undefined;

    return SUMMARY_ITEMS.map((item, idx) => {
      const copy = { ...item } as any;
      if (idx === 0) {
        copy.count =
          typeof summaryData.total_wd_this_month === "number"
            ? `₹ ${summaryData.total_wd_this_month.toLocaleString()}`
            : summaryData.total_wd_this_month;
      } else if (idx === 1) {
        copy.count =
          typeof summaryData.wd_today === "number"
            ? `₹ ${summaryData.wd_today.toLocaleString()}`
            : summaryData.wd_today;
      } else if (idx === 2) {
        copy.count = summaryData.active_resources;
      } else if (idx === 3) {
        copy.count = summaryData.active_site_today;
      } else if (idx === 4) {
        copy.count =
          typeof summaryData.total_cost === "number"
            ? `₹ ${summaryData.total_cost.toLocaleString()}`
            : summaryData.total_cost;
      }
      return copy;
    });
  }, [summaryData]);

const handleCheckboxChange = (
  workSiteId: number,
  workAssignmentId: number,
  checked: boolean
) => {
  setCheckedRows(prev => {
    if (checked) {
      return [
        ...prev,
        {
          work_site_id: workSiteId,
          work_assignment_id: workAssignmentId
        }
      ];
    }

    return prev.filter(
      item => item.work_assignment_id !== workAssignmentId
    );
  });
};


  const handleRowSelect = (id: string | number) => {
    const row = paginatedData.find((r) => r.id === id);

    if (!row || row.status !== "SUBMITTED") return;

    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id],
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const selectableIds = paginatedData
        .filter((row) => row.status === "SUBMITTED")
        .map((row) => row.id);

      setSelectedRows(selectableIds);
    } else {
      setSelectedRows([]);
    }
  };

  const isRowSelectable = (row: WorkDoneItem) => {
    return row.status === "SUBMITTED";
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
    let data = [...apiData];

    // Apply tab filtering
    if (activeTab === "Completed") {
      data = data.filter((item) => item.status === "Completed");
    } else if (activeTab === "Pending") {
      data = data.filter((item) => item.status === "Pending");
    }
    // Add other tab filters as needed

    return data;
  }, [activeTab, apiData]);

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

  const { mutate: submitWorkDone, isPending } = useSubmitWorkDone();
const { mutate: wdLock, isPending:isWdLockPending } = useWdSubmissionAction("lock");

const { mutate: wdRevert,isPending:isWdRevertPending } = useWdSubmissionAction("revert");


  const handleSubmit = () => {
    const payload = selectedRows.map((id) => ({
      work_assignment_id: Number(id),
    }));

    submitWorkDone(payload);
  };
  const handleCancel =()=>{
    setSelectedRows([]);
  }

  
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


  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, itemsPerPage]);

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
const handleSubmitCheckbox = () => {

  const grouped: Record<number, WDSubmissionLockAssignment[]> = {};

  checkedRows.forEach(item => {

    if (!grouped[item.work_site_id]) {
      grouped[item.work_site_id] = [];
    }

    grouped[item.work_site_id].push({
      id: item.work_assignment_id
    });

  });

  const firstSiteId = Number(Object.keys(grouped)[0]);

  const payload: WDSubmissionLockPayload = {
    work_site_id: firstSiteId,
    work_assignment_id: grouped[firstSiteId]
  };

  wdLock(payload, {
    onSuccess: () => {
      setCheckedRows([]);
    }
  });

};
const handleRevertCheckbox = () => {

  const grouped: Record<number, WDSubmissionLockAssignment[]> = {};

  checkedRows.forEach(item => {

    if (!grouped[item.work_site_id]) {
      grouped[item.work_site_id] = [];
    }

    grouped[item.work_site_id].push({
      id: item.work_assignment_id
    });

  });

  const firstSiteId = Number(Object.keys(grouped)[0]);

  const payload: WDSubmissionLockPayload = {
    work_site_id: firstSiteId,
    work_assignment_id: grouped[firstSiteId]
  };

  wdLock(payload, {
    onSuccess: () => {
      setCheckedRows([]);
    }
  
  });

};
 useEffect(() => {
    setSelectedRows([]);
    setCheckedRows([])
  }, [activeTab]);


  return (
    <div className="bg-white dark:bg-gray-900 font-inter pb-1.5 relative">
      <WorkDoneHeader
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
          totalCount: workData?.data.total_records || 0,
          totalPages: workData?.data.total_pages || 0,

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
        onRowSubmit={handleSubmitCheckbox}
        rowSubmitting={isWdLockPending}
        onRevert={handleRevertCheckbox}
        reverting={isWdRevertPending}
            date_filter= {filters?.date_filter}
    from_date= {filters?.from_date}
    to_date= {filters?.to_date}
      />
    </div>
  );
};

export default WorkDoneContent;
