"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import CreateClaimForm from "./ReburismentForm";
import SlideInForm from "@/components/common/sideform";
import { DataTable } from "../ui/table"; 
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import Filter from "@/components/common/Filter";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ActionMenu } from "../ui/ActionMenu";
import { EditClaimModal } from "./ReimbursmentEditClaim";
import { ViewClaimModal } from "./ReimbursmentViewClaim";
import { PageHeader } from "@/components/common/PageHeader";
import {
  reburismentHref,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import { Column } from "@/types/tables";
import { EmployeeAttendanceCount } from "@/types/Summarize";
import {
  useAttendanceSummary,
  useEmployeeAttendanceCount,
} from "@/hooks/useSummary";

export function DropdownHeaderIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}

// --- Types ---
interface SubExpense {
  site_no: string;
  type: string;
  amount: number;
  amount_per_site: number;
  approved_amount: number;
}

interface ReimbursementRecord {
  id: number;
  date: string;
  site_id: string;
  from: string;
  to: string;
  amount: number;
  approved_amount: number;
  status: string;
  sub_expenses?: SubExpense[];
    employee: string;
}

const employeeNames = [
  "Akshay",
  "Akhil",
  "Jaspal",
  "Aashish",
  "Simar",
  "Samit",
  "Amit",
  "Rohan"
];

type SortField = keyof ReimbursementRecord;

const ReimbursementSummary: React.FC = () => {
  const [reimbursementRecords, setReimbursementRecords] = useState<ReimbursementRecord[]>([]);

   const [selectedEmployee, setSelectedEmployee] = useState<string>(employeeNames[0]);


  const [expenseType, setExpenseType] = useState<"LOCAL" | "OUTSTATION" | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [selectedReimbursement, setSelectedReimbursement] = useState("Reimbursement List");
  const [isReimbursementDropdownOpen, setIsReimbursementDropdownOpen] = useState(false);
  const [filters, setFilters] = useState<{
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }>({});
  // --- Modal States ---
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [modalPosition, setModalPosition] = useState<{ top: number; right: number } | undefined>(undefined);
  const [selectedRecord, setSelectedRecord] = useState<ReimbursementRecord | null>(null);

  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  
  const router = useRouter();

  // --- NEW: Column Selection State ---
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "date", "site_id", "from", "to", "amount", "status"
  ]);
const {
    data: employeeAttendanceData,
    isLoading: isEmployeeAttendanceLoading,
  } = useEmployeeAttendanceCount({
    date_filter: filters.date_filter,
    from_date: filters.from_date,
    to_date: filters.to_date,
    keyword: filters.keyword,
  });

  const employeeList = useMemo(() => {
    if (!employeeAttendanceData?.data) return [];

    return employeeAttendanceData.data.map((emp, index) => ({
      id: emp.employee_id ?? index + 1,
      employee: `${emp.employee_name ?? "N/A"} `,
      originalData: emp,
    }));
  }, [employeeAttendanceData]);
    const handleFilterChange = (newFilters: {
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }) => {
    if (
      Object.keys(newFilters).length === 0 ||
      Object.values(newFilters).every((v) => !v)
    ) {
      setFilters({});
      setCurrentPage(1);
      return;
    }
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1);
  };
useEffect(() => {
    const mockData: ReimbursementRecord[] = [
      {
        id: 1,
        date: "06-07-2025",
        site_id: "NOKIA-HR-JIO-RF",
        from: "Panchkula",
        to: "Ambala",
        amount: 100,
        approved_amount: 100,
        status: "Submitted",
        sub_expenses: [
          { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
          { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
          { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ],
        employee: "Akshay"
      },
      {
        id: 2,
        date: "06-07-2025",
        site_id: "ERIC-HP-AIR-5G",
        from: "Panchkula",
        to: "Ambala",
        amount: 250,
        approved_amount: 250,
        status: "Submitted",
        sub_expenses: [],
        employee: "Akshay"
      },
      {
        id: 3,
        date: "06-07-2025",
        site_id: "NOKIA-HR-JIO-RF",
        from: "Panchkula",
        to: "Ambala",
        amount: 300,
        approved_amount: 250,
        status: "Approved",
        sub_expenses: [],
        employee: "Akhil"
      },
      // More records for different employees...
    ];
    setReimbursementRecords(mockData);
  }, []);

  const handleSort = (field: string) => {
    const key = field as SortField;
    if (sortField === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(key);
      setSortDirection("asc");
    }
  };

  const sortedRecords = useMemo(() => {
    if (!sortField) return reimbursementRecords;
    return [...reimbursementRecords].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (!aVal) return 1;
      if (!bVal) return -1;
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [reimbursementRecords, sortField, sortDirection]);

  // Filter records based on search query
  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return sortedRecords;
    
    const query = searchQuery.toLowerCase().trim();
    return sortedRecords.filter(record =>
      record.date.toLowerCase().includes(query) ||
      record.site_id.toLowerCase().includes(query) ||
      record.from.toLowerCase().includes(query) ||
      record.to.toLowerCase().includes(query) ||
      record.amount.toString().includes(query) ||
      record.status.toLowerCase().includes(query)
    );
  }, [sortedRecords, searchQuery]);

  const currentRecords = filteredRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderExpandedRow = (record: ReimbursementRecord) => {
    if (!record.sub_expenses || record.sub_expenses.length === 0) return null;
    

    return (
      <>
        <tr className="bg-white  animate-in fade-in slide-in-from-top-1 duration-200">
           <td colSpan={3} className="p-0"></td>
           <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">Site No.</th>
           <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">Expense Type</th>
           <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">Amount</th>
           <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">Amount Per Site</th>
           <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">Approve Amount</th>
           <th className="py-2 px-2"></th>
           <th className="py-2 px-2"></th>
        </tr>

        {record.sub_expenses.map((sub, idx) => (
          <tr 
            key={`${record.id}-sub-${idx}`} 
            className="bg-gray-50/30 hover:bg-gray-50 border-none"
          >
            <td colSpan={3} className="p-0"></td>

            <td className="py-1 px-2 text-sm text-gray-500 font-medium">
               {sub.site_no}
            </td>

            <td className="py-1 px-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                   <span>{sub.type}</span>
                   <ImageIcon size={14} className="text-blue-500" />
                </div>
            </td>

            <td className="py-1 px-2 text-sm text-gray-700 font-medium">
                {sub.amount}
            </td>
            
            <td className="py-1 px-2 text-sm text-gray-700 font-medium">
                {sub.amount_per_site}
            </td>

            <td className="py-1 px-2 text-sm text-gray-700 font-medium">
                {sub.approved_amount}
            </td>

            <td className="py-1"></td>
            <td className="py-1"></td>
          </tr>
        ))}
      </>
    );
  };


  // --- ACTIONS HANDLERS ---


  // --- 1. Define ALL Data Columns (Excluding Action) ---
  const allColumnDefs = useMemo<Column<ReimbursementRecord>[]>(() => [
    { 
        accessorKey: "date", 
        header: "Date", 
        sortable: true, 
        className: "text-[#000000]",
        cell: (r) => r.date
    },
    { 
        accessorKey: "site_id", 
        header: "Site ID", 
        sortable: true, 
        cell: (r) => r.site_id
    },
    { 
        accessorKey: "from", 
        header: "From", 
        sortable: true, 
        cell: (r) => r.from
    },
    { 
        accessorKey: "to", 
        header: "To", 
        sortable: true, 
        cell: (r) => r.to
    },
    { 
        accessorKey: "amount", 
        header: "Amount", 
        sortable: true, 
        cell: (r) => r.amount.toString()
    },
    { 
        accessorKey: "status", 
        header: "Claim Status", 
        sortable: true, 
        cell: (r) => <StatusBadge status={r.status} /> 
    },
  ], []);
// Add this inside your ReimbursementSummary component, after the allColumnDefs

const employeeColumns = useMemo<Column<{id: number; employee: string; originalData: any}>[]>(() => [
  { 
    accessorKey: "employee", 
    header: "Employee Name", 
    sortable: false,
    className: "text-gray-700 font-medium",
    cell: (r) => (
      <div className={`${selectedEmployee === r.employee.trim() ? 'text-blue-600 font-semibold' : ''}`}>
        {r.employee}
      </div>
    )
  },
  
], [selectedEmployee]);
  // --- 2. Generate Configs for Modal ---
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

    

    return [...visibleDataColumns];
  }, [allColumnDefs, selectedColumns]);

  return (
    <div className=" bg-white dark:bg-gray-900 pb-1.5 ">
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <PageHeader 
            title="Summary"
            dropdownItems={[
              {
                label: "Reimbursement List", 
                onClick: () => router.push("/admin/reimbursement") 
              },
              { 
                label: "Disbursement", 
                onClick: () => router.push("/admin/reimbursement/disbursement") 
              }
            ]}
          />
        </div>
        <div className="flex items-center space-x-1">
          <Breadcrumbs
            items={[{ label: reimbursementLabel, href: reburismentHref }]}
          />
         
        </div>
      </div>

      <div className="flex items-center gap-4 mb-2">
        
      </div>
<div className="flex gap-1 min-h-[calc(100vh-125px)]">



<div className="w-60 flex flex-col border-l border-r border-gray-200 rounded-lg overflow-hidden">
  <div className="flex-1 overflow-y-auto">
    <DataTable
      data={employeeList}
      columns={employeeColumns}
      keyField="id"
      isLoading={isEmployeeAttendanceLoading}
      onRowClick={(item) => setSelectedEmployee(item.employee.trim())}
      rowClassName={(item) =>
        `cursor-pointer ${
          selectedEmployee === item.employee.trim()
            ? "bg-blue-50 border-l-4 border-blue-500"
            : "hover:bg-gray-50"
        }`
      }
    />
  </div>
</div>

      <DataTable
        data={currentRecords}
        columns={columns}
        keyField="id"
        sortColumn={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        onCustomizeColumns={() => setShowColumnModal(true)}
        renderExpandedRow={renderExpandedRow}
        pagination={{
            currentPage: currentPage,
            totalCount: filteredRecords.length,
            pageSize: itemsPerPage,
            totalPages: Math.ceil(filteredRecords.length / itemsPerPage),
            onPageChange: setCurrentPage,
            onPageSizeChange: setItemsPerPage
        }}
        
        
      /></div>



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

export default ReimbursementSummary;