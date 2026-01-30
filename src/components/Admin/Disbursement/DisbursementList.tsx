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
import { MoreHorizontal } from "lucide-react";
import { ExportIcon, ImportIcon } from "../svg/svg";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";
import { getDisbursementList } from "@/lib/api/disbursement/disbursementApi";
 // You'll need to create this API function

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
  
  // Export State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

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
    date_filter: filters?.date_filter,
    from_date: filters?.from_date,
    to_date: filters?.to_date,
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

  // --- EXPORT HANDLERS ---
  const handleExportClick = () => {
    setIsExportModalOpen(true);
  };

  const handleConfirmExport = async ({
    from_date,
    to_date,
    file_type,
  }: {
    from_date: string;
    to_date: string;
    file_type: "csv" | "xls";
  }) => {
    try {
      // Call your disbursement API to get all data for export
      // You'll need to create this API function similar to getAttendanceDetails
      const res = await getDisbursementList({
        from_date,
        to_date,
       is_export:true,
       
      });

      const records = res?.data?.records || [];
      if (!records.length) {
        toast.error("No data found");
        return;
      }

      // Define the export fields for disbursement
      const exportFields = [
        
         
        {
          key: "claim_unique_id",
          label: "Claim Unique Id ",
          get: (r: any) => r.claim_unique_id ?? "N/A",
        },
        {
          key: "employee_email",
          label: "Employee Email",
          get: (r: any) => r.employee?.employee_email || "N/A",
        },
     
        {
          key: "circle",
          label: "Circle",
          get: (r: any) => r.circle?.code || "N/A",
        },
        {
          key: "total_amount",
          label: "Total Amount",
          get: (r: any) => {
            const amount = r.total_amount || 0;
            return amount > 0 ? `${amount}` : "0";
          },
        },
       {
        key: "pending_amount",
        label: "Pending Amount",
        get: (r: any) => {
          const total = r.total_amount || 0;
          const paid = r.amount_disbursed || 0; // Changed from paid_so_far to amount_disbursed
          const pending = total - paid;
          return pending > 0 ? pending : 0;
        },
      },
        {
          key: "pay",
          label: "Pay",
          get: (r: any) => {
           return "0";
          },
        },
     
        {
          key: "remarks",
          label: "Remarks",
         get: (r: any) => r.remarks ?? r.original?.remarks ?? "N/A",

        },
        // Add payment history if available
       
        
      ];

      if (file_type === "csv") {
        const headers = exportFields.map((f) => f.label);
        const rows = records.map((r: any) =>
          exportFields
            .map((f) => {
              let value = f.get(r);
              if (value === undefined || value === null || value === "")
                value = "N/A";
              return `"${String(value).replace(/"/g, '""')}"`;
            })
            .join(",")
        );

       const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");

const blob = new Blob([csv], {
  type: "text/csv;charset=utf-8;",
});


        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `disbursement_${from_date}_to_${to_date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // XLS (simple HTML table approach)
        let table = "<table><tr>";
        exportFields.forEach((f) => (table += `<th>${f.label}</th>`));
        table += "</tr>";

        records.forEach((r: any) => {
          table += "<tr>";
          exportFields.forEach((f) => {
            let value = f.get(r);
            if (value === undefined || value === null || value === "")
              value = "N/A";
            table += `<td>${value}</td>`;
          });
          table += "</tr>";
        });
        table += "</table>";

        const blob = new Blob([table], {
          type: "application/vnd.ms-excel",
        });

        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `disbursement_${from_date}_to_${to_date}.xls`;
        a.click();
      }

      toast.success("Exported successfully");
      setIsExportModalOpen(false);
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Export failed");
    }
  };
  const handleImport = () => {
    router.push("/admin/reimbursement/Upload");
 
  };

  // Handle Pay Click
  const handlePayClick = (record: DisbursementRecord) => {
    const inputs = inputRefs.current[record.id];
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
      remarks: inputs?.remarks || record.remarks || "",
    };

    payClaim({ id: record.id, payload });
  };

  const records = disbursementData.records;
  const totalCount = disbursementData.totalCount;
  const totalPages = disbursementData.totalPages;

  // --- CLIENT SIDE FILTERING & SORTING ---
  const processedRecords = useMemo(() => {
    let data = [...records];

    if (searchQuery) {
      const lowerQ = searchQuery.toLowerCase();
      data = data.filter(r => 
        r.employee_name.toLowerCase().includes(lowerQ) || 
        r.reported_manager.toLowerCase().includes(lowerQ) ||
        r.circle.toLowerCase().includes(lowerQ)
      );
    }

    data.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        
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
              key={`amt-${record.id}-${record.paid_so_far}`}
              onChange={(e) => handleInputChange(record.id, "amount", e.target.value)}
              className="w-full bg-transparent focus:outline-none text-gray-800 text-sm"
              onWheel={(e) => e.currentTarget.blur()}
            />
          </div>
        )
      },
      {
  accessorKey: "remarks_col" as keyof DisbursementRecord,
  header: "Remarks",
  sortable: false,
  cell: (record) => {
    // 1. Check if the user is Finance
    if (role === "Finance") {
      return (
        <input
          type="text"
          key={`rem-${record.id}-${record.payment_history.length}`}
          defaultValue={record.remarks}
          onChange={(e) => handleInputChange(record.id, "remarks", e.target.value)}
          placeholder="Remarks if any"
          className="bg-transparent focus:outline-none text-sm w-full placeholder:text-gray-400"
        />
      );
    }
    
    // 2. Read-only view for other roles
    return (
      <span className="text-sm text-gray-600">
        {record.remarks || "-"}
      </span>
    );
  }
}
    ];

    return defs.filter(col => {
    if (col.accessorKey === "disbursal_col" as string)
 {
        return role === 'Finance';
      }
      return true;
    });
  }, [role]);

  const columnConfigs = useMemo(() => {
    return allColumnDefs.map(col => ({
        key: col.accessorKey as string,
        label: col.header as string
    }));
  }, [allColumnDefs]);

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
            disabled={isPaying}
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
      {/* Export Modal */}
      <ExportAttendanceModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleConfirmExport}
      />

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
                 onClick: () => router.push("/admin/reimbursement/summary") 
               }
             ]}
            />
        </div>
        
        <div className="flex items-center space-x-1">
          <Breadcrumbs items={[
            { label: "Reimbursement", href: "/admin/reimbursement" },
            { label: "Disbursement List", href: "/admin/reimbursement/disbursement" }
          ]} />
          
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
                onClick: handleExportClick,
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