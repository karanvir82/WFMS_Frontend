"use client";

import React, { useState, useMemo } from "react";

import { useRouter } from "next/navigation";
import {
  defaultVisibleColumns,
  getMultiSelectFilterValue,
  serializeNumberFilterValue,
  WCC_NUMBER_FILTER_PARAM_MAP,
  wccColumns,
  wccTabs,
} from "../constants/wcc.constant";
import { useAuthSession } from "@/hooks/useAuthSession";
import { ops, pm } from "@/utils/constants";
import { useSearchParams } from "next/navigation";
import WccHeader from "./WccHeader";
import WccTableSection from "./WccTable";
import { useUpdateWccStatus, useWcc } from "../hooks/useWcc";
import useWccSummary from "../hooks/useWccSummary";
import useWccTable from "../hooks/useWccTable";
import { useSite } from "@/hooks/useSite";
import { UpdateWccStatusPayload, WccNumberFilterParamKey } from "../types/wcc.types";
import { ColumnFilterValue, NumberFilterValue } from "@/types/filters";



const WccContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("Pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<any>({});
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  
  const searchParams = useSearchParams();
  const poId = searchParams.get("po_id");
  const router = useRouter();
      const { token, userInfo, status: sessionStatus } = useAuthSession();
        const userRole = userInfo.role || "";
     const isPM = userRole === pm || userRole === "PM";
       const isDH = userRole === ops || userRole === "OOPS" || userRole === "DH";
       const isFinance = userRole === "Finance"|| userRole === "finance";
  const [columnFilters, setColumnFilters] = useState<
    Record<string, ColumnFilterValue>
  >({});

  const [siteFilterSearch, setSiteFilterSearch] = useState("");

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
  const viewStatus =
    activeTab === "Completed" ? "completed" : "pending";

  const numberFilterParams = useMemo(() => {
    const params: Partial<Record<WccNumberFilterParamKey, string>> = {};

    (Object.keys(WCC_NUMBER_FILTER_PARAM_MAP) as Array<
      keyof typeof WCC_NUMBER_FILTER_PARAM_MAP
    >).forEach((columnKey) => {
      const filterKey = WCC_NUMBER_FILTER_PARAM_MAP[columnKey];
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
 
      sign_completion_date: undefined,
      wcc_submit_date: undefined,
      wcc_receive_date: undefined,
       date: undefined,
    };

    // Handle date column filter
  
const dateColumnFilter = columnFilters.date;
    if (dateColumnFilter && !Array.isArray(dateColumnFilter) && 'date' in dateColumnFilter) {
      params.date = dateColumnFilter.date;
    }
    // Handle sign_completion_date column filter
    const signCompletionDateFilter = columnFilters.sign_completion_date;
    if (signCompletionDateFilter && !Array.isArray(signCompletionDateFilter) && 'date' in signCompletionDateFilter) {
      params.sign_completion_date = signCompletionDateFilter.date;
    }

    // Handle wcc_submit_date column filter
    const wccSubmitDateFilter = columnFilters.wcc_submit_date;
    if (wccSubmitDateFilter && !Array.isArray(wccSubmitDateFilter) && 'date' in wccSubmitDateFilter) {
      params.wcc_submit_date = wccSubmitDateFilter.date;
    }

    // Handle wcc_recieve_date column filter
    const wccRecieveDateFilter = columnFilters.wcc_receive_date;
    if (wccRecieveDateFilter && !Array.isArray(wccRecieveDateFilter) && 'date' in wccRecieveDateFilter) {
      params.wcc_receive_date = wccRecieveDateFilter.date;
    }

    return params;
  }, [columnFilters]);

  const { data, isLoading: isWccLoading } = useWcc(Number(poId), {
    page: currentPage,
    limit: itemsPerPage,
    date_filter: filters?.date_filter,
    from_date: filters?.from_date,
    to_date: filters?.to_date,
    site_id: getMultiSelectFilterValue(columnFilters.site_id),
    wcc_status: getMultiSelectFilterValue(columnFilters.wcc_status),
    view_type: viewStatus,
    ...numberFilterParams,
    ...(dateFilterParams.sign_completion_date && { sign_completion_date: dateFilterParams.sign_completion_date }),
    ...(dateFilterParams.wcc_submit_date && { wcc_submit_date: dateFilterParams.wcc_submit_date }),
    ...(dateFilterParams.wcc_receive_date && { wcc_recieve_date: dateFilterParams.wcc_receive_date }),
    ...(dateFilterParams.date && { date: dateFilterParams.date }),
  });
  const summaryItems = useWccSummary(data);

  const wccTable = useWccTable({
    rawData: data,
    activeTab: activeTab,
  });

  const {
    paginatedData,
    sortField,
    sortDirection,
    handleSort,

    selectedRows,
    handleRowSelect,
    handleSelectAll,
    isRowSelectable,
  } = wccTable;

  const { mutate: updateStatus, isPending } = useUpdateWccStatus();

 const handleSubmit = () => {
  // Get the selected rows data
  const selectedRowsData = paginatedData.filter((row) => 
    selectedRows.includes(row.id)
  );

  const payload: UpdateWccStatusPayload = selectedRowsData.map((row) => ({
    work_site_id: Number(row.work_site_id), // or whatever field contains the site ID
    po_id: Number(poId), // from the URL param
    status: 3, // or appropriate status value
    wcc_bundle_id: row.wcc_bundle_id, // if available in your data
    wcc_sign_completion_dt: row.sign_completion_date,
    wcc_recieve_date: row.wcc_receive_date,
    wcc_no: row.wcc_no,
    wcc_recieving_amt: row.wcc_receiving_amt,
    remarks: row.remarks,
  }));

  updateStatus(payload, {
    onSuccess: () => {
      handleSelectAll(false);
    },
  });
};
  const handleCancel = () => {
    handleSelectAll(false);
  };

  const allColumns = useMemo(() => {
    return wccColumns.map((col) => {
      if (col.accessorKey === "site_id") {
        return {
          ...col,
          filterOption: siteFilterOptions,
          filterSearch: setSiteFilterSearch,
        };
      }

      return col;
    });
  }, [siteFilterOptions]);
  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string),
    );
  }, [visibleColumns, allColumns]);

  const RowClickHandler = () => {
    router.push("/admin/workdone");
  };

  return (
    <div className="bg-white font-inter dark:bg-gray-900 pb-1.5  relative">
      <WccHeader
      poID={Number(poId)}
        filters={filters} 
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setSearchQuery(newFilters.keyword || "");
        }}
        items={summaryItems}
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
          totalCount: data?.total_records || 0,
          pageSize: itemsPerPage,
          totalPages: data?.total_pages || 0,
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
        isRowSelectable={isRowSelectable}
        onRowClick={RowClickHandler}
        onSubmit={handleSubmit}
        isSubmitting={isPending}
        isLoading={isWccLoading}
        onCancel={handleCancel}
           columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
 
        isDH={isDH}
        isFinance={isFinance}
      />
    </div>
  );
};
export default WccContent;
