"use client";

import React, { useState, useMemo } from "react";

import { useRouter } from "next/navigation";
import {
  defaultVisibleColumns,
  wccColumns,
  wccTabs,
} from "../constants/wcc.constant";
import WccHeader from "./WccHeader";
import WccTableSection from "./WccTable";
import { useUpdateWccStatus, useWcc } from "../hooks/useWcc";
import useWccSummary from "../hooks/useWccSummary";
import useWccTable from "../hooks/useWccTable";

const WccContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("Pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<any>({});
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);
  const [currentPage, setCurrentPage] = useState(1);
const [itemsPerPage, setItemsPerPage] = useState(20);

  const router = useRouter();
const { data, isLoading: isWccLoading } = useWcc({
  page: currentPage,
  limit: itemsPerPage,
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
    const payload = selectedRows.map((id) => ({
      wcc_id: id,
      status: 1,
    }));

    updateStatus(payload as any, {
      onSuccess: () => {
        handleSelectAll(false);
      },
    });
  };
  const handleCancel = () => {
    handleSelectAll(false);
  };

  const allColumns = wccColumns;

  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string),
    );
  }, [visibleColumns]);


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
      />
    </div>
  );
};
export default WccContent;
