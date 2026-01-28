"use client";

import React, { useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "../ui/table";
import Filter from "@/components/common/Filter";
import { Column } from "@/types/tables";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { HistoryPopup } from "./HistoryPopup";
import { DisbursementRecord } from "@/types/disbursement";
import { useDisburseClaim, useDisbursementList } from "@/hooks/useDisbursementList";
import { Button } from "../ui/button";
import { useAuthSession } from "@/hooks/useAuthSession";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { MenuDropdown } from "../ui/ImportExportMenu/ImportExportMenu";
import { Image as ImageIcon, MoreHorizontal } from "lucide-react";
import { ExportIcon, ImportIcon } from "../svg/svg";

type RowInputState = {
  amount?: string;
  remarks?: string;
};

// --- Main Page Component ---
const DisbursementList: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const router = useRouter();

  // --- STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Filters & Sorting
  const [filters, setFilters] = useState<any>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof DisbursementRecord>("employee_name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // UI States
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [popupData, setPopupData] = useState<{ record: DisbursementRecord | null, pos: { top: number, left: number } }>({ record: null, pos: { top: 0, left: 0 } });
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const role = userInfo.role || "";

  // Column Customization
  
  const initialColumns = role === "Finance" 
  ? [
      "employee_name",
      "reported_manager",
      "circle",
      "total_amount",
      "disbursal_col",
      "remarks_col"
    ]
  : [
      "employee_name",
      "reported_manager",
      "circle",
      "total_amount",
      "remarks_col"
    ];

const [selectedColumns, setSelectedColumns] = useState<string[]>(initialColumns);

  // --- API HOOK INTEGRATION ---
  const {
    data: disbursementData = {
      records: [],
      totalCount: 0,
      page: 1,
      totalPages: 0,
      pageSize: 10,
    },
    isLoading,
  } = useDisbursementList({
    page: currentPage,
    page_size: itemsPerPage,
    // Map filter component outputs to API params
    date_filter: filters?.date_filter,
    from_date: filters?.from_date,
    to_date: filters?.to_date,
    // Note: 'date' param can be mapped here if the Filter component provides a specific date picker
  });

  const { mutate: payClaim, isPending: isPaying } = useDisburseClaim();

  const inputRefs = useRef<Record<number, RowInputState>>({});

  // Helper to safely update refs
  const handleInputChange = (id: number, field: keyof RowInputState, value: string) => {
    if (!inputRefs.current[id]) {
      inputRefs.current[id] = { amount: "", remarks: "" };
    }
    inputRefs.current[id][field] = value;
  };

  // --- HANDLERS ---
  const handlePayClick = (record: DisbursementRecord) => {
    const inputs = inputRefs.current[record.id];
    // Validation
    const amountVal = inputs?.amount ? parseFloat(inputs.amount) : 0;
    
    if (!amountVal || amountVal <= 0) {
      toast.error("Please enter a valid disbursement amount greater than 0.");
      return;
    }
    else if (amountVal + record.paid_so_far > record.total_amount) {
      toast.error(`Disbursement exceeds total amount. You can disburse up to ₹ ${record.total_amount - record.paid_so_far}.`);
      return;
    }

    const payload = {
      amount_disbursed: amountVal,
      remarks: inputs?.remarks || record.remarks || "", // Use typed remarks, fallback to existing, or empty
    };

    payClaim({ id: record.id, payload });
  };

  const records = disbursementData.records;
  const totalCount = disbursementData.totalCount;
  const totalPages = disbursementData.totalPages;

  // --- CLIENT SIDE FILTERING & SORTING ---
  // Since the API only supports date filters, we perform text search and sorting on the client side
  // for the current page of data.
  const processedRecords = useMemo(() => {
    let data = [...records];

    // 1. Client-side Search
    if (searchQuery) {
      const lowerQ = searchQuery.toLowerCase();
      data = data.filter(r => 
        r.employee_name.toLowerCase().includes(lowerQ) || 
        r.reported_manager.toLowerCase().includes(lowerQ) ||
        r.circle.toLowerCase().includes(lowerQ)
      );
    }

    // 2. Client-side Sorting
    data.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        
        // Handle undefined/null
        if (aVal === undefined || aVal === null) return 1;
        if (bVal === undefined || bVal === null) return -1;
        
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    return data;
  }, [records, searchQuery, sortField, sortDirection]);

  // --- HANDLERS ---
  const handleSort = (field: string) => {
    const key = field as keyof DisbursementRecord;
    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  const handleAmountClick = (record: DisbursementRecord, e: React.MouseEvent) => {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      setPopupData({
          record,
          pos: { top: rect.bottom + 5, left: rect.left }
      });
      setIsPopupOpen(true);
  };

  const handleImport = () => {
 
  };

  const handleExport = () => {
 
  };

  // --- COLUMNS DEFINITION ---
  const allColumnDefs = useMemo<Column<DisbursementRecord>[]>(() => {
    const defs: Column<DisbursementRecord>[] = [
      {
        accessorKey: "employee_name",
        header: "Employee Name",
        sortable: true,
        className: "font-medium"
      },
      {
        accessorKey: "reported_manager",
        header: "Reported Manager",
        sortable: true
      },
      {
        accessorKey: "circle",
        header: "Circle",
        sortable: true
      },
      {
        accessorKey: "total_amount",
        header: "Total Amount",
        sortable: true,
        cell: (record) => {
          const hasPartial = record.paid_so_far > 0;
          const text = hasPartial
            ? `₹ ${record.paid_so_far}/ ₹ ${record.total_amount}`
            : `₹ ${record.total_amount}`;
          return (
            <button
              onClick={(e) => handleAmountClick(record, e)}
              className="hover:bg-gray-100 px-2 py-1 -ml-2 rounded transition-colors text-left"
            >
              <span className="">{text}</span>
            </button>
          );
        }
      },
      {
        accessorKey: "disbursal_col" as keyof DisbursementRecord,
        header: "Disbursal",
        sortable: false,
        cell: (record) => (
          <div className="flex items-center text-gray-400 border-b border-blue-200 w-24 pb-0.5">
            <span className="mr-1 text-sm">₹</span>
            <input
              type="number"
              placeholder="0"
              // key ensures input clears when data refreshes (paid_so_far changes)
              key={`amt-${record.id}-${record.paid_so_far}`} 
              onChange={(e) => handleInputChange(record.id, "amount", e.target.value)}
              className="w-full bg-transparent focus:outline-none text-gray-800 text-sm"
              onWheel={(e) => e.currentTarget.blur()} // Prevents scroll changing numbers
            />
          </div>
        )
      },
      {
        accessorKey: "remarks_col" as keyof DisbursementRecord,
        header: "Remarks",
        sortable: false,
        cell: (record) => (
          <input
            type="text"
            // key ensures input clears/resets when data refreshes
            key={`rem-${record.id}-${record.payment_history.length}`}
            defaultValue={record.remarks}
            onChange={(e) => handleInputChange(record.id, "remarks", e.target.value)}
            placeholder="Remarks if any"
            className="bg-transparent focus:outline-none  text-sm w-full placeholder:text-gray-400"
          />
        )
      }
    ];

    // Filter out disbursal_col if not Finance
    return defs.filter(col => {
      if (col.accessorKey === 'disbursal_col' as string) {
        return role === 'Finance';
      }
      return true;
    });

  }, [role]); // Dependent on role

  const columnConfigs = useMemo(() => {
    return allColumnDefs.map(col => ({
        key: col.accessorKey as string,
        label: col.header as string
    }));
  }, [allColumnDefs]);

  // Add role-based visibility for actionCol and disbursal_col
  const columns = useMemo(() => {
    const visibleDataColumns = allColumnDefs
      .filter(col => selectedColumns.includes(col.accessorKey as string))
      .sort((a, b) => 
        selectedColumns.indexOf(a.accessorKey as string) - 
        selectedColumns.indexOf(b.accessorKey as string)
      );

    if (role === "Finance") {
      const actionCol: Column<DisbursementRecord> = {
        accessorKey: "action_col" as keyof DisbursementRecord,
        header: "",
        sortable: false,
        cell: (record) => (
          <Button
            className="text-[12px] font-bold px-2 py-1 rounded shadow-sm"
            variant="secondary"
            size="xs"
            disabled={isPaying} // Disable while any payment is processing
            onClick={() => handlePayClick(record)}
          >
           {isPaying ? <Loader2 className="w-3 h-3 animate-spin" /> : "PAY"}
          </Button>
        )
      };
      visibleDataColumns.push(actionCol);
    }

    return visibleDataColumns;
  }, [allColumnDefs, selectedColumns, role, isPaying]);

  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5 min-h-screen">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
           <PageHeader 
             title="Disbursement List"
             dropdownItems={[
               { 
                 label: "Reimbursement List", 
                 onClick: () => router.push("/admin/reimbursement") 
               },
               { 
                 label: "Summary", 
                 onClick: () => router.push("/admin/reimbursement/summarize") 
               }
             ]}
            />
        </div>
        
        <div className="flex items-center space-x-1">
           <Breadcrumbs items={[{ label: "Reimbursement", href: "/admin/reimbursement" },{
                 label: "Disbursement List",
                 href: "/admin/reimbursement/disbursement",}]} />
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

      {/* Filter & Customize Columns Section */}
      <div className="flex items-center gap-4 mb-2">
        <Filter
          onFilterChange={(newFilters) => {
            setFilters(newFilters);
            setSearchQuery(newFilters.keyword || "");
          }}
          showKeyword={true}
          showAddFilter={false}
        />
      </div>

      {/* Data Table */}
      <DataTable
        data={processedRecords}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        sortColumn={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCustomizeColumns={() => setShowColumnModal(true)}
        pagination={{
            currentPage: currentPage,
            totalCount: totalCount,
            pageSize: itemsPerPage,
            totalPages: totalPages,
            onPageChange: setCurrentPage,
            onPageSizeChange: (size) => {
                setItemsPerPage(size);
                setCurrentPage(1);
            }
        }}
      />

      {/* Popup for Payment History */}
      <HistoryPopup 
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        data={popupData.record}
        position={popupData.pos}
      />

      {/* Customize Columns Modal */}
      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSave={(newColumns) => setSelectedColumns(newColumns as string[])}
        title="Customize Columns"
      />
    </div>
  );
};

export default DisbursementList;