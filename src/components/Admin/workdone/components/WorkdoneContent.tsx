"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  useSubmitWorkDone,
  useWdSubmissionAction,
  useWdSubmissionRevert,
  useWorkDone,
} from "../hooks/useWorkdone";
import {
  WDSubmissionLockAssignment,
  WDSubmissionLockPayload,
  WorkDoneItem,
} from "../types/workdone.types";
import { transformApiResponseToWorkDoneItems } from "../utils/helper";
import {
  defaultVisibleColumns,
  getMultiSelectFilterValue,
  workdoneColumns,
  workdoneTabs,
} from "../constants/workdone.constant";
import { usePermissions } from "@/hooks/usePermissions";
import WorkDoneTableSection from "./WorkdoneTable";
import WorkDoneHeader from "./WorkdoneHeader";
import { approve, workdone, edit, view } from "@/utils/routerConstant ";
import { useAuthSession } from "@/hooks/useAuthSession";
import { ops, pm } from "@/utils/constants";
import { useWorkDoneSummaryItems } from "../hooks/useWorkDoneSummaryItems";
import { useWorkDoneFilters } from "../hooks/useWorkDoneFilters";

const WorkDoneContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("All Sites");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<any>({});
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [checkedRows, setCheckedRows] = useState<
    { work_site_id: number; work_assignment_id: number }[]
  >([]);
  const [submittingSiteId, setSubmittingSiteId] = useState<number | null>(null);
  const [revertingSiteId, setRevertingSiteId] = useState<number | null>(null);
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const userRole = userInfo.role || "";
  const isPM = userRole === pm || userRole === "PM";
  const isDH = userRole === ops || userRole === "OOPS" || userRole === "DH";
  const { hasPermission } = usePermissions();
  const canView = hasPermission(workdone, view);
  const canEdit = hasPermission(workdone, edit);
  const canApprove = hasPermission(workdone, approve);
  const viewType =
    activeTab === "Work Done Submission" ||
    activeTab === "All Tasks" ||
    activeTab === "All Sites"
      ? undefined
      : activeTab?.toLowerCase();

  const {
    columnFilters,
    setColumnFilters,
    numberFilterParams,
    dateFilterParams,
    filterOptions,
    filterSearchHandlers,
  } = useWorkDoneFilters({
    sessionStatus,
  });
  const [selectedRows, setSelectedRows] = useState<(string | number)[]>([]);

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
      site_id: getMultiSelectFilterValue(columnFilters.site_id),
      project_id: getMultiSelectFilterValue(columnFilters.project),
      view_type: viewType ?? null,
      assigned_by: getMultiSelectFilterValue(columnFilters.pm_name),
      circle_id: getMultiSelectFilterValue(columnFilters.circle),
      status: getMultiSelectFilterValue(columnFilters.status),
      po_id: getMultiSelectFilterValue(columnFilters.po_number),
      ...numberFilterParams,
      ...(dateFilterParams.start_date && {
        start_date: dateFilterParams.start_date,
      }),
      ...(dateFilterParams.end_date && { end_date: dateFilterParams.end_date }),
    },

    activeTab === "Work Done Submission",
  );

  const apiData: WorkDoneItem[] = useMemo(() => {
    if (!workData?.data?.records) return [];
    return transformApiResponseToWorkDoneItems(workData.data.records);
  }, [workData]);

  const { summaryItems } = useWorkDoneSummaryItems({
    data: workData?.data,
  });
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
    if (!row || row.status !== "READY FOR WCC SUBMISSION") return;
    const hasReadyActivity = row.work_types?.some((workType) =>
      workType.activities?.some(
        (activity) => activity.wd_status === "READY FOR WCC SUBMISSION",
      ),
    );
    if (!hasReadyActivity) return;
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id],
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const selectableIds = paginatedData
        .filter(
          (row) =>
            row.status === "READY FOR WCC SUBMISSION" &&
            row.work_types?.some((workType) =>
              workType.activities?.some(
                (activity) => activity.wd_status === "READY FOR WCC SUBMISSION",
              ),
            ),
        )
        .map((row) => row.id);
      setSelectedRows(selectableIds);
    } else {
      setSelectedRows([]);
    }
  };

  const isRowSelectable = (row: WorkDoneItem) => {
    return (
      row.status === "READY FOR WCC SUBMISSION" &&
      row.work_types?.some((workType) =>
        workType.activities?.some(
          (activity) => activity.wd_status === "READY FOR WCC SUBMISSION",
        ),
      )
    );
  };

  const tabs = workdoneTabs;

  const allColumns = useMemo(() => {
    return workdoneColumns.map((col) => {
      if (col.accessorKey === "circle") {
        return {
          ...col,
          filterOption: filterOptions.circle,
          filterSearch: filterSearchHandlers.circle,
        };
      }

      if (col.accessorKey === "site_id") {
        return {
          ...col,
          filterOption: filterOptions.site,
          filterSearch: filterSearchHandlers.site,
        };
      }

      if (col.accessorKey === "project") {
        return {
          ...col,
          filterOption: filterOptions.project,
          filterSearch: filterSearchHandlers.project,
        };
      }
      if (col.accessorKey === "po_number") {
        return {
          ...col,
          filterOption: filterOptions.po,
          filterSearch: filterSearchHandlers.po,
        };
      }
      if (col.accessorKey === "pm_name") {
        return {
          ...col,
          filterOption: filterOptions.reportedTo,
          filterSearch: filterSearchHandlers.reportedTo,
        };
      }

      return col;
    });
  }, [
    filterOptions.circle,
    filterOptions.site,
    filterOptions.project,
    filterOptions.reportedTo,
    filterOptions.po,
  ]);

  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);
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

  const handleSubmit = (siteId?: number) => {
    if (checkedRows.length === 0) return;

    const rowsToSubmit = siteId
      ? checkedRows.filter((item) => item.work_site_id === siteId)
      : checkedRows;

    if (!rowsToSubmit.length) return;

    setSubmittingSiteId(siteId ?? null);

    const payload = rowsToSubmit.map((item) => ({
      work_assignment_id: item.work_assignment_id,
    }));

    submitWorkDone(payload, {
      onSuccess: () => {
        setCheckedRows((prev) =>
          siteId ? prev.filter((item) => item.work_site_id !== siteId) : [],
        );
        if (siteId) {
          setSelectedRows((prev) => prev.filter((id) => id !== siteId));
        } else {
          setSelectedRows([]);
        }
      },
      onSettled: () => {
        setSubmittingSiteId(null);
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

    const payload: WDSubmissionLockPayload = selectedRows
      .map((siteId) => {
        const site = apiData.find((item) => item.id === siteId);

        if (!site) return null;

        const assignments: WDSubmissionLockAssignment[] = [];

        site.work_types?.forEach((type) => {
          type.activities?.forEach((activity) => {
            if (
              activity.work_assignment_id &&
              activity.wd_status === "READY FOR WCC SUBMISSION"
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
      })
      .filter(Boolean) as WDSubmissionLockPayload;

    if (!payload.length) return;

    wdLock(payload, {
      onSuccess: () => {
        setSelectedRows([]);
        setCheckedRows([]);
      },
    });
  };
  const handleCancelExpanded = () => {
    setCheckedRows([]);
  };
  const handleRevert = (siteId?: number) => {
    if (checkedRows.length === 0) return;

    const rowsToRevert = siteId
      ? checkedRows.filter((item) => item.work_site_id === siteId)
      : checkedRows;

    if (!rowsToRevert.length) return;

    const uniqueSiteIds = Array.from(
      new Set(rowsToRevert.map((item) => item.work_site_id)),
    );

    if (uniqueSiteIds.length !== 1) {
      console.warn("Revert supports only one site at a time");
      return;
    }

    const targetSiteId = uniqueSiteIds[0];
    const assignments: WDSubmissionLockAssignment[] = rowsToRevert.map(
      ({ work_assignment_id }) => ({ id: work_assignment_id }),
    );

    setRevertingSiteId(targetSiteId);

    const payload = {
      work_site_id: targetSiteId,
      work_assignment_id: assignments,
    };

    wdRevert(payload, {
      onSuccess: () => {
        setCheckedRows((prev) =>
          prev.filter((item) => item.work_site_id !== targetSiteId),
        );
        setSelectedRows((prev) => prev.filter((id) => id !== targetSiteId));
      },
      onSettled: () => {
        setRevertingSiteId(null);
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
        canView={canView}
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
          totalCount: workData?.data?.total_count ?? 0,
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
        submittingSiteId={submittingSiteId}
        isLoading={isWorkdataLoading}
        handleCancel={handleCancel}
        onRowSubmit={handleSubmitRow}
        rowSubmitting={isWdLockPending}
        onRevert={handleRevert}
        reverting={isWdRevertPending}
        revertingSiteId={revertingSiteId}
        date_filter={filters?.date_filter}
        from_date={filters?.from_date}
        to_date={filters?.to_date}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        handleCancelExpanded={handleCancelExpanded}
        isPM={isPM}
        isDH={isDH}
      />
    </div>
  );
};

export default WorkDoneContent;
