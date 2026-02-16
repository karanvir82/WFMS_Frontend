"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { MoreHorizontal, ArrowDownLeft } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import {
  dprHref,
  dprLabel,
  wccHref,
  wccLabel,
} from "@/utils/breadCrumbsConstant";
import { useRouter } from "next/navigation";

import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";

import { PageHeader } from "@/components/common/PageHeader";
import SummarySection from "@/components/Admin/ui/Summary/SummarySection";
import Filter from "@/components/common/Filter";
import Tabs from "@/components/Admin/ui/tab/Tab";

import { Column } from "@/types/tables";

import { DataTable } from "@/components/Admin/ui/table";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";

import { cn } from "@/utils/classMerge";
import { Button } from "@/components/Admin/ui/button";
import { ExportIcon, ImportIcon } from "@/components/Admin/svg/svg";
import { WccRecord } from "./Type/WccRecord";

import { getWccStatusColor } from "./Constant/StatusColor";
import { mockData } from "./Constant/Moackdata";
const WCC: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("Pending");
  const [searchQuery, setSearchQuery] = useState("");

  const handleImport = () => {};
  const handleExport = () => {};
  const [filters, setFilters] = useState<any>({});

  const tabs = [
    { id: "Pending", label: "Pending" },
    { id: "Completed", label: "Completed" },
  ];
  const isSelectionEnabled = activeTab === "Pending";


  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortField, setSortField] = useState<keyof WccRecord>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    "date",
    "site_id",
    "sign_completion_date",
    "work_done",
    "wcc_submit_date",
    "wcc_receive_date",
    "status",
    "grn_no",
    "rec_amount",
    "remarks",
    "invoice_no",
  ]);
  const router = useRouter();
  const [columnFilters, setColumnFilters] = useState<Record<string, any[]>>({});

  // Temporary hardcoded
  const siteFilterOptions = [
    { label: "Site 1", value: "site1" },
    { label: "Site 2", value: "site2" },
    { label: "Site 3", value: "site3" },
  ];

  const filteredByTab = useMemo(() => {
    return mockData.filter((item) =>
      activeTab === "Pending"
        ? item.status !== "Accepted"
        : item.status === "Accepted",
    );
  }, [activeTab]);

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
    const key = field as keyof WccRecord;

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
      .filter((row) => row.status === "Ready for Submission")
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

  const allColumns: Column<WccRecord>[] = [
    { accessorKey: "date", header: "Date", sortable: true },
    {
      accessorKey: "site_id",
      header: "Site ID",
      sortable: true,
      filterable: true,
      filterOption: siteFilterOptions,
    },
    {
      accessorKey: "sign_completion_date",
      header: "Sign Completion Date",
      sortable: true,
    },
    { accessorKey: "work_done", header: "Work Done", sortable: true },
    {
      accessorKey: "wcc_submit_date",
      header: "WCC Submit Date",
      sortable: true,
    },
    {
      accessorKey: "wcc_receive_date",
      header: "WCC Receive Date",
      sortable: true,
    },
    {
      accessorKey: "status",
      header: "WCC Status",
      sortable: true,
      cell: (row) => {
        const color = getWccStatusColor(row.status);

        return <span className={`font-normal ${color}`}>{row.status}</span>;
      },
    },

    { accessorKey: "grn_no", header: "WCC/GRN No." },
    { accessorKey: "rec_amount", header: "WCC Rec Amt." },
    { accessorKey: "remarks", header: "Remarks" },
    { accessorKey: "invoice_no", header: "Invoice No." },
  ];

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
      <div className="flex justify-between items-center mb-1 mt-[-14px]">
        <div className="flex items-center space-x-2">
          <PageHeader title="WCC" />
        </div>
        <div className="flex items-center space-x-1 ">
          <Breadcrumbs items={[{ label: wccLabel, href: wccHref }]} />

          {/* DATE FILTER DROPDOWN */}
          <div className="relative mt-2 flex justify-between items-center">
            <Filter
              onFilterChange={(newFilters) => {
                setFilters(newFilters);
                setSearchQuery(newFilters.keyword || "");
              }}
              showKeyword={false}
              showAddFilter={false}
            />
          </div>
          <div className="relative ">
            <MenuDropdown
              trigger={<MoreHorizontal className="w-4 h-4 rotate-90 " />}
              items={[
                {
                  label: "Import",
                  icon: <ImportIcon className="w-3.5 h-3.5 text-blue-600" />,
                  onClick: handleImport,
                },
                {
                  label: "Export",
                  icon: <ExportIcon className="w-3.5 h-3.5 text-blue-600" />,
                  onClick: handleExport,
                },
              ]}
            />
          </div>
        </div>
      </div>

      <SummarySection
        heading="PAYMENT SUMMARY"
        className="gap-16"
        items={[
          {
            title: "Client",
            count: "XYZ Pvt. Ltd.",
            icon: (
              <ArrowDownLeft
                size={25}
                strokeWidth={2}
                className="text-orange-light-2 rounded-full"
              />
            ),
            bg: "bg-orange-light-1",
          },
          {
            title: "Circle",
            count: "Haryana",
          },
          {
            title: "Project",
            count: "NOKIA-HR-RF",
          },
          {
            title: "PO Date",
            count: "27/01/2026",
          },
          {
            title: "PO Number",
            count: "58",
          },
          {
            title: "Quantity",
            count: " 10 / 48",
          },
          {
            title: "Location",
            count: "Haryana",
          },
          {
            title: "Valid From",
            count: "10/04/2026",
          },
          {
            title: "Valid To",
            count: "10/04/2027",
          },
        ]}
      />
      <div className="relative mt-2 flex justify-between items-center">
        {/* Left: Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* Right: Action Buttons (only when rows selected) */}

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            disabled={selectedRows.length === 0}
          >
            Submit
          </Button>

          <Button
            variant="outline"
            size="xs"
            disabled={selectedRows.length === 0}
          >
            Revert
          </Button>
        </div>
      </div>

      <DataTable
        data={paginatedData}
        columns={columns}
        keyField="id"
        tableClassName="overflow-x-auto"
        // selectedRows={selectedRows}
        // onRowSelect={handleRowSelect}
        // onSelectAll={handleSelectAll}
        isRowSelectable={(row) => row.status === "Ready for Submission"}
        rowClassName={(row) =>
          cn("whitespace-nowrap ", row.status === "Invoiced" && "text-gray-16")
        }
        onRowClick={RowClickHandler}
        sortColumn={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
      enableSelection={isSelectionEnabled}
  selectedRows={isSelectionEnabled ? selectedRows : []}
  onRowSelect={isSelectionEnabled ? handleRowSelect : undefined}
  onSelectAll={isSelectionEnabled ? handleSelectAll : undefined}
        onSearchChange={setSearchQuery}
        onCustomizeColumns={() => setShowColumnModal(true)}
        pagination={{
          currentPage,
          totalCount: sortedData.length,
          pageSize: itemsPerPage,
          totalPages: Math.ceil(sortedData.length / itemsPerPage),
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setItemsPerPage(size);
            setCurrentPage(1);
          },
        }}
      />

      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={allColumns.map((col) => ({
          key: col.accessorKey as string,
          label: col.header as string,
        }))}
        selectedColumns={visibleColumns}
        onSave={(newColumns) => setVisibleColumns(newColumns as string[])}
        title="Customize Columns"
      />
    </div>
  );
};
export default WCC;
