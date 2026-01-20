"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react"; // Or your preferred icon
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "../ui/table";
import Filter from "@/components/common/Filter";
import { Column } from "@/types/tables";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";

// --- Types ---
interface PaymentHistoryItem {
  role: string;
  date: string;
  paid_amount: number;
  pending_amount: number;
}

interface DisbursementRecord {
  id: number;
  employee_name: string;
  reported_manager: string;
  circle: string;
  total_amount: number;
  paid_so_far: number;
  history?: PaymentHistoryItem[];
  disbursal_col?: string;
  remarks_col?: string;
  action_col?: string; // Added to fix the error
}

// --- Popup Component ---
// This is the small white card shown in your screenshot
interface HistoryPopupProps {
  isOpen: boolean;
  onClose: () => void;
  data: DisbursementRecord | null;
  position: { top: number; left: number };
}

const HistoryPopup: React.FC<HistoryPopupProps> = ({ isOpen, onClose, data, position }) => {
  if (!isOpen || !data) return null;

  return (
    <>
      <div className="fixed inset-0 z-[99] bg-transparent" onClick={onClose} />
      <div 
        className="fixed z-[100] bg-white rounded-lg shadow-xl border border-gray-200 w-64 p-4 animate-in fade-in zoom-in-95 duration-200"
        style={{ top: position.top, left: position.left }}
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="text-sm font-semibold text-gray-800 mb-3">Payment History</h4>
        
        {/* Timeline Line */}
        <div className="relative border-l border-gray-200 ml-1.5 pl-4 space-y-4">
          {data.history?.map((item, idx) => (
             <div key={idx} className="relative">
                {/* Dot */}
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-white border-2 border-gray-300"></div>
                
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-semibold text-gray-700">{item.role}</span>
                  <span className="text-[10px] text-gray-400">{item.date}</span>
                </div>
                
                <div className="flex items-center gap-2 mb-1">
                   <span className="text-xs text-gray-500">Added:</span>
                   <span className="text-[10px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                     Paid ₹ {item.paid_amount}
                   </span>
                </div>
                <div className="text-xs text-gray-500">
                   Pending: <span className="text-gray-900 font-medium">₹ {item.pending_amount}</span>
                </div>
             </div>
          ))}

          {(!data.history || data.history.length === 0) && (
            <div className="text-xs text-gray-400 italic">No payment history found.</div>
          )}
        </div>
      </div>
    </>
  );
};

// --- Main Page Component ---
const DisbursementList: React.FC = () => {
  const router = useRouter();
  const [records, setRecords] = useState<DisbursementRecord[]>([]);
  
  // Table State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof DisbursementRecord>("employee_name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Customize Columns Modal State
  const [showColumnModal, setShowColumnModal] = useState(false);
  // Define all possible columns
  const allColumns = [
    { key: "employee_name", label: "Employee Name" },
    { key: "reported_manager", label: "Reported Manager" },
    { key: "circle", label: "Circle" },
    { key: "total_amount", label: "Total Amount" },
    { key: "disbursal_col", label: "Disbursal" },
    { key: "remarks_col", label: "Remarks" }
  ];
  // Default selected columns
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "employee_name",
    "reported_manager",
    "circle",
    "total_amount",
    "disbursal_col",
    "remarks_col"
  ]);

  // Popup State
  const [popupData, setPopupData] = useState<{ record: DisbursementRecord | null, pos: { top: number, left: number } }>({ record: null, pos: { top: 0, left: 0 } });
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  // Mock Data Loading
  useEffect(() => {
    const mockData: DisbursementRecord[] = [
      {
        id: 1,
        employee_name: "Akshay",
        reported_manager: "Harpreet Singh",
        circle: "Himachal Pradesh",
        total_amount: 6000,
        paid_so_far: 3000,
        history: [
            { role: "Finance", date: "07 Dec, 6:24 PM", paid_amount: 3000, pending_amount: 3000 }
        ]
      },
      {
        id: 2,
        employee_name: "Akhil",
        reported_manager: "Jaspal Kumar",
        circle: "Haryana",
        total_amount: 5000,
        paid_so_far: 0,
        history: []
      },
      {
        id: 3,
        employee_name: "Jaspal",
        reported_manager: "Rajiv Gupta",
        circle: "Punjab",
        total_amount: 6000,
        paid_so_far: 0,
        history: []
      },
      {
        id: 4,
        employee_name: "Aashish",
        reported_manager: "Akhil",
        circle: "Chandigarh",
        total_amount: 4000,
        paid_so_far: 0,
        history: []
      },
       {
        id: 5,
        employee_name: "Simar",
        reported_manager: "Sanjeev Jain",
        circle: "Mumbai",
        total_amount: 5500,
        paid_so_far: 0,
        history: []
      },
      {
        id: 6,
        employee_name: "Samit",
        reported_manager: "Rajiv Gupta",
        circle: "Punjab",
        total_amount: 6000,
        paid_so_far: 0,
        history: []
      },
    ];
    setRecords(mockData);
  }, []);

  // --- Handlers ---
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
          pos: { top: rect.bottom + 5, left: rect.left } // Align below the text
      });
      setIsPopupOpen(true);
  };

  // --- Data Processing ---
  const filteredRecords = useMemo(() => {
    let data = [...records];
    if (searchQuery) {
      const lowerQ = searchQuery.toLowerCase();
      data = data.filter(r => 
        r.employee_name.toLowerCase().includes(lowerQ) || 
        r.reported_manager.toLowerCase().includes(lowerQ) ||
        r.circle.toLowerCase().includes(lowerQ)
      );
    }
    
    // Sorting
    data.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (aVal === undefined) return 1;
        if (bVal === undefined) return -1;
        
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    return data;
  }, [records, searchQuery, sortField, sortDirection]);

  const currentRecords = filteredRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- Columns Definition ---
  const columns = useMemo<Column<DisbursementRecord>[]>(() => {
    const map: Record<string, Column<DisbursementRecord>> = {
      employee_name: {
        accessorKey: "employee_name",
        header: "Employee Name",
        sortable: true,
        className: "font-medium text-gray-700"
      },
      reported_manager: {
        accessorKey: "reported_manager",
        header: "Reported Manager",
        sortable: true
      },
      circle: {
        accessorKey: "circle",
        header: "Circle",
        sortable: true
      },
      total_amount: {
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
              <span className="text-gray-700">{text}</span>
            </button>
          );
        }
      },
      disbursal_col: {
        accessorKey: "disbursal_col",
        header: "Disbursal",
        sortable: false,
        cell: () => (
          <div className="flex items-center text-gray-400 border-b border-blue-200 w-24 pb-0.5">
            <span className="mr-1 text-sm">₹</span>
            <input
              type="text"
              className="w-full bg-transparent focus:outline-none text-gray-800 text-sm"
            />
          </div>
        )
      },
      remarks_col: {
        accessorKey: "remarks_col",
        header: "Remarks",
        sortable: false,
        cell: () => (
          <input
            type="text"
            placeholder="Remarks if any"
            className="bg-transparent focus:outline-none text-gray-600 text-sm w-full placeholder:text-gray-400"
          />
        )
      }
    };
    // Always add the action column at the end
    const actionCol: Column<DisbursementRecord> = {
      accessorKey: "action_col",
      header: "",
      sortable: false,
      cell: () => (
        <button className="bg-[#1763D0] hover:bg-blue-700 text-white text-[11px] font-bold px-4 py-1.5 rounded shadow-sm transition-colors">
          PAY
        </button>
      )
    };
    return [...selectedColumns.map((key) => map[key]).filter(Boolean), actionCol];
  }, [selectedColumns, sortField, sortDirection]);

    // Remove unused function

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
        
        {/* Breadcrumbs - Keeping consistent with other pages */}
        <div className="flex items-center space-x-1">
           <Breadcrumbs items={[{ label: "Reimbursement", href: "/admin/reimbursement" },{
                                 label: "Disbursement List",
                                 href: "/admin/reimbursement/disbursement",}]} />
           {/* If you need an action button here like 'Export' it goes here, otherwise empty or ellipsis */}
           <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md border border-gray-200">
              <span className="sr-only">Menu</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
           </button>
        </div>
      </div>

      {/* Filter & Customize Columns Section */}
      <div className="flex items-center gap-4 mb-2">
        <Filter
          onFilterChange={(filters) => setSearchQuery(filters.keyword || "")}
          showKeyword={true}
          showAddFilter={false}
        />
      </div>

      {/* Data Table */}
      <DataTable
        data={currentRecords}
        columns={columns}
        keyField="id"
        sortColumn={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCustomizeColumns={() => setShowColumnModal(true)}
        pagination={{
            currentPage: currentPage,
            totalCount: filteredRecords.length,
            pageSize: itemsPerPage,
            totalPages: Math.ceil(filteredRecords.length / itemsPerPage),
            onPageChange: setCurrentPage,
            onPageSizeChange: setItemsPerPage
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
        columns={allColumns}
        selectedColumns={selectedColumns}
        onSave={(newColumns) => setSelectedColumns(newColumns as string[])}
        title="Customize Columns"
      />
    </div>
  );
};

export default DisbursementList;