"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";

import { useRouter } from "next/navigation";
import { WccRecord, WccTableItem } from "../types/wcc.types";
import {
  defaultVisibleColumns,
  wccColumns,
  wccTabs,
} from "../constants/wcc.constant";
import WccHeader from "./WccHeader";
import WccTableSection from "./WccTable";
import { useUpdateWccStatus, useWcc } from "../hooks/useWcc";
import { transformWccData } from "../utils/helper";
import { ArrowDownLeft } from "lucide-react";

const WccContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("Pending");
  const [searchQuery, setSearchQuery] = useState("");

  const [filters, setFilters] = useState<any>({});

  const tabs = wccTabs;
  const isSelectionEnabled = activeTab === "Pending";

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortField, setSortField] = useState<keyof WccTableItem>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(defaultVisibleColumns);
  const router = useRouter();
  const [columnFilters, setColumnFilters] = useState<Record<string, any[]>>({});

  const { data, isLoading:isWccLoading } = useWcc({
    page: currentPage,
    limit: itemsPerPage,
  });

  const summaryItems = useMemo(() => {
    if (!data) return [];

    const po = data.po;

    return [
      {
        title: "Client",
        count: po?.client_id?.name || "-",
        icon: (
          <ArrowDownLeft
            size={25}
            strokeWidth={2}
            className="text-orange-light-2 rounded-full"
          />
        ),
        bg: "bg-orange-light-1",
      },
      { title: "Circle", count: po?.circle?.name || "-" },
      { title: "Project", count: po?.project?.name || "-" },
      { title: "PO Date", count: po?.po_date || "-" },
      { title: "PO Number", count: po?.po_number || "-" },
      { title: "Quantity", count: po?.quantity ?? "-" },
      { title: "Location", count: po?.location || "-" },
      { title: "Valid From", count: po?.valid_from || "-" },
      { title: "Valid To", count: po?.valid_to || "-" },
    ];
  }, [data]);

  const tableData: WccTableItem[] = useMemo(() => {
    return transformWccData(data?.records || []);
  }, [data]);

  const { mutate: updateStatus, isPending } = useUpdateWccStatus();

  const handleSubmit = () => {
    const payload = selectedRows.map((id) => ({
      wcc_id: id,
      status: 1,
    }));

    updateStatus(payload);
  };
  const handleCancel=()=>{
    setSelectedRows([]);
  }

  const filteredByTab = useMemo(() => {
    // Pending → show everything
    if (activeTab === "Pending") {
      return tableData;
    }

    // Completed → only completed
    if (activeTab === "Completed") {
      return tableData.filter((item) => item.wcc_status === "COMPLETED");
    }

    return tableData;
  }, [tableData, activeTab]);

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
    const key = field as keyof WccTableItem;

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
      .filter(
        (row) =>
          row.wcc_status === "READY_FOR_SUBMISSION" ||
          row.wcc_status === "COMPLETED",
      )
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
        isRowSelectable={(row) =>
          row.wcc_status === "READY_FOR_SUBMISSION" ||
          row.wcc_status === "COMPLETED"
        }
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
