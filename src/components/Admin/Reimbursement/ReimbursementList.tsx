"use client";
import React, { useState, useEffect, useMemo } from "react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import Pagination from "@/components/TableComponent/pagination"; // Keeping your original pagination as requested
import {
  reburismentHref,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import CreateClaimForm from "./ReburismentForm";
import SlideInForm from "@/components/common/sideform";
import { DataTable } from "../ui/table";
import { Column } from "@/types/tables";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { ChevronDown, ChevronRight, Image as ImageIcon } from "lucide-react";
import Filter from "@/components/common/Filter";

interface ReimbursementRecord {
  id: number;
  date: string;
  employee_name: string;
  site_id: string;
  expense_type: string;
  from: string;
  to: string;
  amount: number;
  approved_amount: number;
  status: string; // Added status for badge logic
  sub_expenses?: { // Added for expandable data
    site_no: string;
    type: string;
    amount: number;
    amount_per_site: number;
    approved_amount: number;
  }[];
}

type SortField =
  | "date"
  | "employee_name"
  | "site_id"
  | "expense_type"
  | "from"
  | "to"
  | "amount"
  | "status";

const ReimbursementList: React.FC = () => {
  const [reimbursementRecords, setReimbursementRecords] = useState<
    ReimbursementRecord[]
  >([]);
  const [isSideFormOpen, setIsSideFormOpen] = useState(false);
  const [expenseType, setExpenseType] = useState<"LOCAL" | "OUTSTATION" | null>(
    null
  );
  const [formKey, setFormKey] = useState(0);

  // --- Logic for Side Form ---
  const getTitle = () => {
    if (expenseType === "LOCAL") return "Create Claim > Local";
    if (expenseType === "OUTSTATION") return "Create Claim > Outstation";
    return "Create Claim";
  };
  const handleClose = () => {
    setExpenseType(null);
    setFormKey((prev) => prev + 1);
    setIsSideFormOpen(false);
  };
  const handleSubmit = () => {
    console.log("submitted");
    handleClose();
  };
  const handleTitleClick = () => {
    setExpenseType(null);
  };

  // --- Table State ---
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // --- Filter State ---
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("This Month");
  const [isKeywordDropdownOpen, setIsKeywordDropdownOpen] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState("Keywords");
  const [isReimbursementDropdownOpen, setIsReimbursementDropdownOpen] = useState(false);
  const [selectedReimbursement, setSelectedReimbursement] = useState("Reimbursement List");

  // --- Search State ---
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // --- Data Initialization ---
  useEffect(() => {
    const mockData: ReimbursementRecord[] = [
      {
        id: 1,
        date: "06-07-2025",
        employee_name: "Akshay",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Traveling",
        from: "Panchkula",
        to: "Ambala",
        amount: 100,
        approved_amount: 100,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 2,
        date: "06-07-2025",
        employee_name: "Akhil",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Food",
        from: "Panchkula",
        to: "Ambala",
        amount: 250,
        approved_amount: 250,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 3,
        date: "06-07-2025",
        employee_name: "Jaspal",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Hotel",
        from: "Panchkula",
        to: "Ambala",
        amount: 300,
        approved_amount: 250,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 4,
        date: "06-07-2025",
        employee_name: "Aashish",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Food",
        from: "Panchkula",
        to: "Ambala",
        amount: 150,
        approved_amount: 120,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 5,
        date: "06-07-2025",
        employee_name: "Simar",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Traveling",
        from: "Panchkula",
        to: "Ambala",
        amount: 100,
        approved_amount: 100,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 6,
        date: "06-07-2025",
        employee_name: "Samit",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Food",
        from: "Panchkula",
        to: "Ambala",
        amount: 165,
        approved_amount: 150,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 7,
        date: "06-07-2025",
        employee_name: "Amit",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Traveling",
        from: "Panchkula",
        to: "Ambala",
        amount: 400,
        approved_amount: 350,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
      {
        id: 8,
        date: "06-07-2025",
        employee_name: "Rohan",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Hotel",
        from: "Panchkula",
        to: "Ambala",
        amount: 500,
        approved_amount: 400,
        status: "Approved",
        sub_expenses: [
            { site_no: "Site No. 1", type: "Traveling", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 2", type: "Food", amount: 150, amount_per_site: 50, approved_amount: 150 },
            { site_no: "Site No. 3", type: "Hotel", amount: 300, amount_per_site: 100, approved_amount: 300 },
        ]
      },
    ];
    setReimbursementRecords(mockData);
  }, []);

  // --- SORTING LOGIC ---
  const sortedRecords = useMemo(() => {
    if (!sortField) return reimbursementRecords;
    
    return [...reimbursementRecords].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [reimbursementRecords, sortField, sortDirection]);

  // Pagination Slice
  const currentRecords = sortedRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field: any, direction: "asc" | "desc") => {
    setSortField(field);
    setSortDirection(direction);
  };

  const getStatusColor = (status: string) => {
      if(status === "Approved") return "text-green-600";
      if(status === "Submitted") return "text-orange-400";
      return "text-gray-600";
  };

  const toggleReimbursementDropdown = () => setIsReimbursementDropdownOpen(!isReimbursementDropdownOpen);
  const toggleDateDropdown = () => setIsDateDropdownOpen(!isDateDropdownOpen);
  const toggleKeywordDropdown = () => setIsKeywordDropdownOpen(!isKeywordDropdownOpen);

  const handleDateSelect = (option: string) => {
    setSelectedDate(option);
    setIsDateDropdownOpen(false);
  };
  const handleKeywordSelect = (option: string) => {
    setSelectedKeyword(option);
    setIsKeywordDropdownOpen(false);
  };

  const highlightMatch = (text: string) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery})`, "gi");
    return (
      <span>
        {text.split(regex).map((part, i) =>
          regex.test(part) ? (
            <mark key={i} className="bg-yellow-200 text-black">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  // --- Column Configuration ---
  const allColumnsDefinition: {
    key: SortField;
    label: string;
    render?: (record: ReimbursementRecord) => React.ReactNode;
  }[] = [
    { key: "date", label: "Date", render: (r) => highlightMatch(r.date) },
    { key: "employee_name", label: "Employee Name", render: (r) => highlightMatch(r.employee_name) },
    { key: "site_id", label: "Site ID", render: (r) => highlightMatch(r.site_id) },
    { key: "expense_type", label: "Expense Type", render: (r) => highlightMatch(r.expense_type) },
    { key: "from", label: "From", render: (r) => highlightMatch(r.from) },
    { key: "to", label: "To", render: (r) => highlightMatch(r.to) },
    { key: "amount", label: "Amount", render: (r) => highlightMatch(r.amount.toString()) },
    { key: "status", label: "Claim Status", render: (r) => highlightMatch(r.status) },
  ];

  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "date",
    "employee_name",
    "site_id",
    "expense_type",
    "from",
    "to",
    "amount",
    "status",
  ]);

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  const dateOptions = [
    "Today",
    "This Month",
    "Previous Month",
    "Previous Quater",
    "Previous Year",
  ];
  const keywordOptions = ["Keywords", "Name", "Site ID", "Expense Type"];

  // --- CONVERTING TO DATATABLE COLUMNS ---
  const tableColumns = useMemo<Column<ReimbursementRecord>[]>(() => {
    // 1. First Column: The "Customize" Gear Icon
    const customizeColumn: Column<ReimbursementRecord> = {
      accessorKey: "id" as any, // Dummy accessor
      header: (
        <button onClick={() => setShowColumnModal(true)}>
          <img
            src="/images/icon/customize-icon.svg"
            alt="customize-icon"
            className="w-3.5 h-3.5 mx-auto"
          />
        </button>
      ),
      cell: () => <span className="pl-2"></span>, // Padding matching original
      className: "w-[50px] px-2",
    };

    // 2. Middle Columns: Dynamic based on selectedColumns state
    const dynamicColumns: Column<ReimbursementRecord>[] = selectedColumns.map((colKey) => {
      const def = allColumnsDefinition.find((c) => c.key === colKey);
      return {
        accessorKey: colKey,
        header: def?.label || colKey,
        sortable: true, // This enables the sorting arrows in the DataTable
        cell: (record) => (
            <span className="text-[#5c5c5c] text-sm 2xl:text-base font-normal">
             {def?.render ? def.render(record) : record[colKey]}
            </span>
        ),
        className: "px-2"
      };
    });

    // 3. Last Column: The Search Input
    const searchColumn: Column<ReimbursementRecord> = {
      accessorKey: "id" as any, // Dummy accessor
      header: (
        <div className="flex items-center gap-1 relative">
          <svg
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="w-4 h-4 text-[#2D2D2D] cursor-pointer hover:text-gray-800"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
              clipRule="evenodd"
            />
          </svg>

          {isSearchOpen && (
             <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="absolute left-6 w-32 px-2 py-0.5 text-sm border border-[#e3e3e3] rounded focus:outline-none bg-white z-10"
                autoFocus
             />
          )}
        </div>
      ),
      cell: () => null,
      className: "w-20 px-2"
    };

    return [customizeColumn, ...dynamicColumns, searchColumn];
  }, [selectedColumns, isSearchOpen, searchQuery]);


  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5 ">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <div className="relative reimbursement-dropdown">
            <button
              onClick={toggleReimbursementDropdown}
              className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>{selectedReimbursement}</span>
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Breadcrumbs
            items={[{ label: reimbursementLabel, href: reburismentHref }]}
          />
          {/* Add New Claim Button */}
          <button
            onClick={() => setIsSideFormOpen(true)}
            className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm "
          >
            <span>Add New Claim</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="flex items-center gap-4 mb-2">
        <Filter
          onFilterChange={(filters) => {
            // Update state based on filters
            setSelectedDate(filters.date_filter || "");
            setSearchQuery(filters.keyword || "");
          }}
          showKeyword={true}
          showAddFilter={false}
        />
      </div>

        <DataTable
            data={currentRecords}
            columns={tableColumns}
            keyField="id"
            onSort={(key, dir) => handleSort(key as SortField, dir)}
            // Pass existing pagination props to the wrapper
            pagination={{
                currentPage: currentPage,
                totalCount: reimbursementRecords.length,
                pageSize: itemsPerPage,
                totalPages: Math.ceil(sortedRecords.length / itemsPerPage),
                onPageChange: setCurrentPage,
                onPageSizeChange: setItemsPerPage
            }}
        />

      {/* Columns Modal (Unchanged logic, just rendered here) */}
      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={allColumnsDefinition.map(col => ({ key: col.key, label: col.label }))}
        selectedColumns={selectedColumns}
        onSave={(newColumns) => setSelectedColumns(newColumns as SortField[])}
        title="Customize Columns"
      />

      <SlideInForm
        open={isSideFormOpen}
        onClose={handleClose}
        title={getTitle()}
        onSubmit={handleSubmit}
        onTitleClick={handleTitleClick}
      >
        <CreateClaimForm
          key={formKey}
          expenseType={expenseType}
          setExpenseType={setExpenseType}
        />
      </SlideInForm>
    </div>
  );
};

export default ReimbursementList;