"use client";

import React, { useState, useMemo } from "react";

import { useRouter } from "next/navigation";
import {
  defaultVisibleColumns,
  wccColumns,
  wccTabs,
} from "../constants/wcc.constant";
import { useSearchParams } from "next/navigation";
import WccHeader from "./WccHeader";
import WccTableSection from "./WccTable";
import { useUpdateWccStatus, useWcc } from "../hooks/useWcc";
import useWccSummary from "../hooks/useWccSummary";
import useWccTable from "../hooks/useWccTable";
import { useSite } from "@/hooks/useSite";
import { UpdateWccStatusPayload } from "../types/wcc.types";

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
  const [columnFilters, setColumnFilters] = useState<
    Record<string, (string | number)[]>
  >({});

  const { data: sitesData, isLoading: isLoadingSites } = useSite({
    is_all: true,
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
  activeTab === "Completed" ? "completed" : "all";
  const { data, isLoading: isWccLoading } = useWcc(Number(poId), {
    page: currentPage,
    limit: itemsPerPage,
    date: filters?.date_filter,
    from_date: filters?.from_date,
    to_date: filters?.to_date,
     site_id:
  columnFilters.site_id?.length
    ? String(columnFilters.site_id[0])
    : undefined,
     view_type: viewStatus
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
    status: 2, // or appropriate status value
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
      />
    </div>
  );
};
export default WccContent;
