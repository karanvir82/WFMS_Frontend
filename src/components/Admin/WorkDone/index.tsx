"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { MoreHorizontal, ImportIcon, ArrowDownLeft } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { dprHref, dprLabel } from "@/utils/breadCrumbsConstant";

import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon } from "@/components/Admin/svg/svg";
import { PageHeader } from "@/components/common/PageHeader";
import SummarySection from "@/components/Admin/ui/Summary/SummarySection";
import Filter from "@/components/common/Filter";
import Tabs from "@/components/Admin/ui/tab/Tab";
import { DataTable } from "@/components/Admin/ui/table";
import { Column } from "@/types/tables";

import { StatusBadge } from "@/components/common/StatusBadge";
import { WorkDoneItem } from "./Component/Types/WorkDoneRecord";
import { mockWorkDoneData } from "./Component/Constant/WorkDone";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { cn } from "@/utils/classMerge";


const WorkDone: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("All Sites");
  const [searchQuery, setSearchQuery] = useState("");

  const handleImport = () => {};
  const handleExport = () => {};
  const [filters, setFilters] = useState<any>({});

  const tabs = [
    { id: "All Sites", label: "All Sites", count: 27 },
    { id: "Completed", label: "Completed" },
    { id: "Pending", label: "Pending" },
    { id: "Unassigned", label: "Unassigned" },
    { id: "Work Done Submission", label: "Work Done Submission" },
    { id: "All Tasks", label: "All Tasks", count: 28 },
  ];

  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  
  // Column customization state
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    "start_date",
    "end_date",
    "site_id",
    "circle",
    "pm_name",
    "project",
    "visit_no",
    "po_number",
    "status",
    "wd",
    "vendor",
    "claim",
    "salary",
    "transport",
    "material",
    "misc",
    "total_cost",
    "delta",
  ]);

  // Column filtering state
  const [columnFilters, setColumnFilters] = useState<Record<string, any[]>>({});

  const tempFilterOptions = [
    { label: "Option 1", value: "option1" },
    { label: "Option 2", value: "option2" },
    { label: "Option 3", value: "option3" },
  ];

  // Define all available columns
const allColumns: Column<WorkDoneItem>[] = [
    {
      accessorKey: "start_date",
      header: "Start Date",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "end_date",
      header: "End Date",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "site_id",
      header: "Site ID",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "circle",
      header: "Circle",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "pm_name",
      header: "PM Name",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "project",
      header: "Project",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "visit_no",
      header: "Visit No.",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "po_number",
      header: "PO Number",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "status",
      header: "Status",
      sortable: true,
      filterable: true,
      filterOption: [
        { label: "Completed", value: "Completed" },
        { label: "Pending", value: "Pending" },
      ],
      cell: (row) => {
        return <StatusBadge status={row.status || "Pending"} />;
      },
    },
    {
      accessorKey: "wd",
      header: "W.D",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
     
    },
    {
      accessorKey: "vendor",
      header: "Vendor",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    },
    {
      accessorKey: "claim",
      header: "Claim",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
      
    },
    {
      accessorKey: "salary",
      header: "Salary",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
     
    },
    {
      accessorKey: "transport",
      header: "Transport",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
      
    },
    {
      accessorKey: "material",
      header: "Material",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
     
    },
    {
      accessorKey: "misc",
      header: "Misc",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
      
    },
    {
      accessorKey: "total_cost",
      header: "Total Cost",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
  
    },
    {
      accessorKey: "delta",
      header: "Delta",
      sortable: true,
      filterable: true,
      filterOption: tempFilterOptions,
    }
  ];

  // Filter visible columns
  const columns = useMemo(() => {
    return allColumns.filter((col) =>
      visibleColumns.includes(col.accessorKey as string)
    );
  }, [visibleColumns]);

  // Filter data based on active tab
  const tabFilteredData = useMemo(() => {
    let data = [...mockWorkDoneData];
    
    // Apply tab filtering
    if (activeTab === "Completed") {
      data = data.filter(item => item.status === "Completed");
    } else if (activeTab === "Pending") {
      data = data.filter(item => item.status === "Pending");
    } 
    // Add other tab filters as needed
    
    return data;
  }, [activeTab]);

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

  // Sort filtered data
  const sortedData = useMemo(() => {
    if (!sortField) return columnFilteredData;

    return [...columnFilteredData].sort((a, b) => {
      const valueA = a[sortField as keyof WorkDoneItem] ?? "";
      const valueB = b[sortField as keyof WorkDoneItem] ?? "";

      if (typeof valueA === "number" && typeof valueB === "number") {
        return sortDirection === "asc"
          ? valueA - valueB
          : valueB - valueA;
      }

      return sortDirection === "asc"
        ? String(valueA).localeCompare(String(valueB))
        : String(valueB).localeCompare(String(valueA));
    });
  }, [sortField, sortDirection, columnFilteredData]);

  // Paginate data
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, itemsPerPage]);

  // Handle column filter change
  const handleColumnFilter = (field: string, values: any[]) => {
    setColumnFilters((prev) => ({
      ...prev,
      [field]: values,
    }));
    // Reset to first page when filtering
    setCurrentPage(1);
  };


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

  const renderExpandedRow = (record: WorkDoneItem) => {
    if (!record.work_types?.length) return null;

    return (
      <>
           <tr className="bg-white animate-in fade-in slide-in-from-top-1 duration-200">
          <td colSpan={1} className="p-0"></td>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
             Start Date
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
           Assigne
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
         Type
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
          Activity
          </th>
             <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
           status
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
         WD Status
          </th>
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
          Status
          </th>
          </tr>
        {record.work_types.map((workType, idx) => (
          <React.Fragment key={idx}>
            <tr className="bg-gray-50">
              <td colSpan={1}></td>
              <td className="py-2 text-sm font-medium">
                {workType.start_date}
              </td>
              <td className="py-2 text-sm">
                {workType.assignee}
              </td>
              <td className="py-2 text-sm">
                {workType.type}
              </td>
              <td colSpan={4}></td>
            </tr>

            {workType.activities.map((activity, i) => (
              <tr key={i} className="bg-white">
                <td colSpan={4}></td>
                <td className="py-1 text-sm">
                  {activity.name}
                </td>
                <td className="py-1 text-sm">
                  <StatusBadge status={activity.status} />
                </td>
                <td className="py-1 text-sm">
                  <StatusBadge status={activity.wd_status} />
                </td>
                <td className="py-1 text-sm text-orange-500">
                  ₹ {activity.wd_amount}
                </td>
              </tr>
            ))}
          </React.Fragment>
        ))}
      </>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-900 pb-1.5 relative">
      <div className="flex justify-between items-center mb-1 mt-[-14px]">
        <div className="flex items-center space-x-2">
          <PageHeader title="DPR" />
        </div>
        <div className="flex items-center space-x-1">
          <Breadcrumbs items={[{ label: dprLabel, href: dprHref }]} />

          {/* DATE FILTER DROPDOWN */}
          <div className="relative mt-2">
            <Filter
              onFilterChange={(newFilters) => {
                setFilters(newFilters);
                setSearchQuery(newFilters.keyword || "");
              }}
              showKeyword={false}
              showAddFilter={false}
            />
          </div>
         
          
          <div className="relative">
            <MenuDropdown
              trigger={<MoreHorizontal className="w-4 h-4 rotate-90" />}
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
        items={[
          {
            title: "Total Work Done this Month",
            count: "₹ 2,634,567",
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
            title: "Work-Done Today",
            count: "₹ 63,456",
          },
          {
            title: "Active Resources",
            count: 63,
          },
          {
            title: "Active Sites Today(15/Jan/26)",
            count: 27,
          },
          {
            title: "Total Cost",
            count: "₹ 41***67",
          },
        ]}
      />

      <div className="relative mt-2 flex justify-between items-center">
        {/* Left: Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={handleTabChange} />


      </div>

      <DataTable
        data={paginatedData}
        columns={columns}
        keyField="id"
        sortColumn={sortField as string}
        sortDirection={sortDirection}
        onSort={handleSort}
        renderExpandedRow={renderExpandedRow}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      
        // Customize columns button in table
        onCustomizeColumns={() => setIsCustomizeOpen(true)}
        rowClassName={(row) => cn("whitespace-nowrap")}
        tableClassName="overflow-x-auto"
        // Pagination props
        pagination={{
          currentPage,
          totalCount: sortedData.length,
          pageSize: itemsPerPage,
          totalPages: Math.ceil(sortedData.length / itemsPerPage),
          onPageChange: (page) => setCurrentPage(page),
          onPageSizeChange: (size) => {
            setItemsPerPage(size);
            setCurrentPage(1); // Reset to first page when changing page size
          },
        }}
      />

      {/* Customize Columns Modal */}
      <CustomizeColumnsModal
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        columns={allColumns.map((col) => ({
          key: col.accessorKey as string,
          label: col.header as string,
        }))}
        selectedColumns={visibleColumns}
        onSave={(newColumns) => {
          setVisibleColumns(newColumns as string[]);
          setIsCustomizeOpen(false);
        }}
        title="Customize Work Done Columns"
      />
    </div>
  );
};

export default WorkDone;