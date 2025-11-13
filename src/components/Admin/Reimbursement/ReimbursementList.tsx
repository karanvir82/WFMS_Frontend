"use client";
import React, { useState, useEffect } from "react";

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
}

type SortField =
  | "date"
  | "employee_name"
  | "site_id"
  | "expense_type"
  | "from"
  | "to"
  | "amount"
  | "approved_amount";

const ReimbursementList: React.FC = () => {
  const [reimbursementRecords, setReimbursementRecords] = useState<
    ReimbursementRecord[]
  >([]);
  const [sortField, setSortField] = useState<SortField>("date");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filterDays, setFilterDays] = useState("Last 7 days");
  const [keywords, setKeywords] = useState("Keywords");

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
      },
      {
        id: 9,
        date: "06-07-2025",
        employee_name: "Akshay",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Traveling",
        from: "Panchkula",
        to: "Ambala",
        amount: 100,
        approved_amount: 100,
      },
      {
        id: 10,
        date: "06-07-2025",
        employee_name: "Akhil",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Food",
        from: "Panchkula",
        to: "Ambala",
        amount: 250,
        approved_amount: 250,
      },
      {
        id: 11,
        date: "06-07-2025",
        employee_name: "Jaspal",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Hotel",
        from: "Panchkula",
        to: "Ambala",
        amount: 300,
        approved_amount: 250,
      },
      {
        id: 12,
        date: "06-07-2025",
        employee_name: "Aashish",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Food",
        from: "Panchkula",
        to: "Ambala",
        amount: 150,
        approved_amount: 120,
      },
      {
        id: 13,
        date: "06-07-2025",
        employee_name: "Simar",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Traveling",
        from: "Panchkula",
        to: "Ambala",
        amount: 100,
        approved_amount: 100,
      },
      {
        id: 14,
        date: "06-07-2025",
        employee_name: "Samit",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Food",
        from: "Panchkula",
        to: "Ambala",
        amount: 165,
        approved_amount: 150,
      },
      {
        id: 15,
        date: "06-07-2025",
        employee_name: "Amit",
        site_id: "NOKIA-HR-JIO-RF",
        expense_type: "Traveling",
        from: "Panchkula",
        to: "Ambala",
        amount: 400,
        approved_amount: 350,
      },
      {
        id: 16,
        date: "06-07-2025",
        employee_name: "Rohan",
        site_id: "ERIC-HP-AIR-5G",
        expense_type: "Hotel",
        from: "Panchkula",
        to: "Ambala",
        amount: 500,
        approved_amount: 400,
      },
    ];
    setReimbursementRecords(mockData);
  }, []);

  const totalPages = Math.ceil(reimbursementRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(
    startIndex + itemsPerPage,
    reimbursementRecords.length
  );
  const currentRecords = reimbursementRecords.slice(startIndex, endIndex);

  const handleSort = (field: SortField) => {
    setSortField(field);
  };

  const getSiteIdColor = (siteId: string) => {
    return siteId.includes("ERIC-HP-AIR-5G")
      ? "text-blue-600"
      : "text-gray-600";
  };
  const [isReimbursementDropdownOpen, setIsReimbursementDropdownOpen] =
    useState(false);
  const [selectedReimbursement, setSelectedReimbursement] =
    useState("Reimbursement List");

  const toggleReimbursementDropdown = () => {
    setIsReimbursementDropdownOpen(!isReimbursementDropdownOpen);
  };

  const handleReimbursementSelect = (option: string) => {
    setSelectedReimbursement(option);
    setIsReimbursementDropdownOpen(false);
  };

  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("This Month");

  const [isKeywordDropdownOpen, setIsKeywordDropdownOpen] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState("Keywords");

  const toggleDateDropdown = () => setIsDateDropdownOpen(!isDateDropdownOpen);
  const toggleKeywordDropdown = () =>
    setIsKeywordDropdownOpen(!isKeywordDropdownOpen);

  const handleDateSelect = (option: string) => {
    setSelectedDate(option);
    setIsDateDropdownOpen(false);
  };

  const handleKeywordSelect = (option: string) => {
    setSelectedKeyword(option);
    setIsKeywordDropdownOpen(false);
  };

  const dateOptions = [
    "Today",
    "This Month",
    "Previous Month",
    "Previous Quater",
    "Previous Year",
  ];
  const keywordOptions = ["Keywords", "Name", "Site ID", "Expense Type"];
  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const highlightMatch = (text: string) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 text-black">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };
  const allColumns: {
    key: SortField;
    label: string;
    render?: (record: ReimbursementRecord) => React.ReactNode;
  }[] = [
    { key: "date", label: "Date", render: (r) => highlightMatch(r.date) },
    {
      key: "employee_name",
      label: "Employee Name",
      render: (r) => highlightMatch(r.employee_name),
    },
    {
      key: "site_id",
      label: "Site ID",
      render: (r) => highlightMatch(r.site_id),
    },
    {
      key: "expense_type",
      label: "Expense Type",
      render: (r) => highlightMatch(r.expense_type),
    },
    { key: "from", label: "From", render: (r) => highlightMatch(r.from) },
    { key: "to", label: "To", render: (r) => highlightMatch(r.to) },
    {
      key: "amount",
      label: "Amount",
      render: (r) => highlightMatch(r.amount.toString()),
    },
    {
      key: "approved_amount",
      label: "Approved Amount",
      render: (r) => highlightMatch(r.approved_amount.toString()),
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<SortField[]>([
    "date",
    "employee_name",
    "site_id",
    "expense_type",
    "from",
    "to",
    "amount",
    "approved_amount",
  ]);

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<SortField[]>([]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      {/* Header */}
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <div className="relative reimbursement-dropdown">
            <button
              onClick={toggleReimbursementDropdown}
              className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>{selectedReimbursement}</span>
              <svg
                className={`w-4 h-4 text-gray-600 transform transition-transform ${
                  isReimbursementDropdownOpen ? "rotate-180" : ""
                }`}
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
            </button>

            {isReimbursementDropdownOpen && (
              <div className="absolute left-0 mt-[4px] w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                <div className="py-1">
                  <button
                    onClick={() =>
                      handleReimbursementSelect("Reimbursement List")
                    }
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      selectedReimbursement === "Reimbursement List"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Reimbursement List
                  </button>
                  <button
                    onClick={() => handleReimbursementSelect("Reimbursement")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      selectedReimbursement === "Reimbursement"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Reimbursement
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-1">
          {/* Add New Claim Button */}
          <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center  text-xs ">
            {" "}
            <span>Add New Claim</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>

          {/* Menu Button */}
          <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="flex items-center gap-4  mb-2">
        <div className="relative ">
          <button
            onClick={toggleDateDropdown}
            className="flex items-center space-x-2  text-sm font-medium text-gray-700 bg-[#FAFAFA] px-3 py-2 rounded-md border border-gray-200 hover:text-gray-900"
          >
            <img
              src="/images/icon/clock-icon.svg"
              alt="clock"
              className="w-4 h-4"
            />
            <span>{selectedDate}</span>
            <svg
              className={`w-5 h-5 text-gray-600 transform transition-transform ${
                isDateDropdownOpen ? "rotate-180" : ""
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M5.25 7.5l4.75 5 4.75-5H5.25z" />
            </svg>
          </button>

          {isDateDropdownOpen && (
            <div className="absolute left-0 mt-1 w-38 bg-white rounded-md shadow-lg border border-gray-200 z-50">
              <div className="py-1">
                {dateOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleDateSelect(option)}
                    className="flex items-center gap-2 w-full px-3.5 py-1 text-sm text-gray-700 hover:bg-gray-100 whitespace-nowrap"
                  >
                    <span
                      className={`w-2 h-2 rounded-full flex items-center justify-center ${
                        selectedDate === option
                          ? "border-[#1763D0] bg-blue-[#1763D0] border-[4px] "
                          : "border-gray-600 border-[1px] "
                      }`}
                    >
                      {selectedDate === option && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    {option}
                  </button>
                ))}
                <div className="flex items-center cursor-pointer gap-2 w-full px-3.5 py-1 text-sm text-gray-700 hover:bg-gray-100  border-t border-[#e3e3e3] whitespace-nowrap">
                  Custom Date
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Keyword Dropdown */}
        <div className="relative">
          <button
            onClick={toggleKeywordDropdown}
            className="flex items-center space-x-2 text-sm font-medium text-gray-700 bg-[#FAFAFA] px-3 py-2 rounded-md border border-gray-200 hover:text-gray-900"
          >
            <svg
              className="w-4 h-4 text-gray-500"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
            <span>{selectedKeyword}</span>
            <svg
              className={`w-5 h-5 text-gray-600 transform transition-transform ${
                isKeywordDropdownOpen ? "rotate-180" : ""
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M5.25 7.5l4.75 5 4.75-5H5.25z" />
            </svg>
          </button>

          {isKeywordDropdownOpen && (
            <div className="absolute left-0 mt-1 w-38 bg-white rounded-md shadow-lg border border-gray-200 z-50">
              <div className="py-1">
                {keywordOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleKeywordSelect(option)}
                    className="flex items-center gap-2 w-full px-4 py-1 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {/* Circle radio style */}
                    <span
                      className={`w-2 h-2 rounded-full border flex items-center justify-center ${
                        selectedKeyword === option
                          ? "border-[#1763D0] bg-blue-[#1763D0] border-[4px] "
                          : "border-gray-600 border-[1px] "
                      }`}
                    >
                      {selectedKeyword === option && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button className="flex items-center space-x-2  text-sm font-medium text-gray-700 bg-[#FAFAFA] px-6 py-1 rounded-md border border-gray-200 hover:text-gray-900">
          {" "}
          <span>Add Filter</span>
          <span className="text-lg">+</span>
        </button>
      </div>

      {/* Table Container */}
      <div className="border border-[#e3e3e3] ">
        <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
          <thead className="bg-[#F4F8FB] dark:bg-gray-700">
            <tr>
              <th className="pl-2   text-right text-xs font-medium text-gray-500 dark:text-gray-300 ">
                <img
                  src="/images/icon/customize-icon.svg"
                  alt="customize-icon"
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => setShowColumnModal(true)}
                />
              </th>
              {selectedColumns.map((colKey) => {
                const col = allColumns.find((c) => c.key === colKey);
                return (
                  <th
                    key={colKey}
                    className="px-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 cursor-pointer"
                    onClick={() => handleSort(colKey)}
                  >
                    <div className="flex items-center gap-1">
                      <span>{col?.label}</span>
                      <span className="text-[10px] text-gray-400">&#8597;</span>
                    </div>
                  </th>
                );
              })}
              <th className="px-2 w-20 text-left text-xs font-medium text-gray-500 dark:text-gray-300 relative">
                <div className="flex items-center gap-1">
                  <svg
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-800"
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
                    <>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search..."
                        className="ml-1 px-2 py-0.5 text-xs border border-[#e3e3e3] rounded focus:outline-none"
                      />
                    </>
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {currentRecords.map((record) => (
              <tr
                key={record.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <td className="pl-2"></td>
                {selectedColumns.map((colKey) => {
                  const col = allColumns.find((c) => c.key === colKey);
                  return (
                    <td key={colKey} className="px-2 text-sm text-gray-600">
                      {col?.render
                        ? col.render(record)
                        : (record as any)[colKey]}
                    </td>
                  );
                })}
                <td className="px-2"></td>
              </tr>
            ))}
          </tbody>
        </table>
        {showColumnModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-4 w-[400px]">
              <h3 className="text-sm font-medium mb-2">Customize Columns</h3>

              {/* Available Columns */}
              <div className="mb-3">
                {allColumns.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 text-xs mb-1"
                  >
                    <input
                      type="checkbox"
                      checked={tempColumns.includes(col.key)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setTempColumns((prev) => [...prev, col.key]);
                        } else {
                          setTempColumns((prev) =>
                            prev.filter((c) => c !== col.key)
                          );
                        }
                      }}
                    />
                    {col.label}
                  </label>
                ))}
              </div>

              {/* Selected Columns (drag to reorder) */}
              <div className="flex flex-wrap gap-2 mb-3">
                {tempColumns.map((colKey, idx) => {
                  const col = allColumns.find((c) => c.key === colKey);
                  return (
                    <span
                      key={colKey}
                      className="px-2 py-1 bg-gray-100 rounded-full text-xs flex items-center gap-1 cursor-move"
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", idx.toString())
                      }
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromIdx = Number(
                          e.dataTransfer.getData("text/plain")
                        );
                        const toIdx = idx;
                        if (fromIdx === toIdx) return;
                        setTempColumns((prev) => {
                          const copy = [...prev];
                          const [moved] = copy.splice(fromIdx, 1);
                          copy.splice(toIdx, 0, moved);
                          return copy;
                        });
                      }}
                    >
                      {col?.label}
                      <button
                        onClick={() =>
                          setTempColumns((prev) =>
                            prev.filter((c) => c !== colKey)
                          )
                        }
                        className="ml-1 text-gray-500 hover:text-red-500 text-[10px]"
                      >
                        ✕
                      </button>
                    </span>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowColumnModal(false)}
                  className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setSelectedColumns(tempColumns);
                    setShowColumnModal(false);
                  }}
                  className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}
        {showColumnModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4  flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center mb-1 mx-4">
                <h2 className="text-[18px] text-[#1763D0] font-medium">
                  Customize Columns
                </h2>
                <button
                  className="text-[#A7A7A7] hover:text-gray-600 text-sm py-[2px] border border-[#e3e3e3] rounded px-2"
                  onClick={() => setShowColumnModal(false)}
                >
                  ✕
                </button>
              </div>

              {/* Divider below heading */}
              <div className="h-px bg-[#e5edf9] mb-2"></div>

              {/* Main Content */}
              <div className="flex gap-3 flex-1 overflow-y-auto mx-4">
                {/* Available Columns */}
                <div className="w-1/2">
                  <h3 className="font-normal text-black mb-3 text-md">
                    Available Columns
                  </h3>

                  <div className="space-y-1 max-h-64 overflow-y-auto  p-2 ">
                    {allColumns.map((col) => (
                      <label
                        key={col.key}
                        className="flex items-center space-x-2 text-[14px]  text-black font-normal"
                      >
                        <input
                          type="checkbox"
                          checked={tempColumns.includes(col.key)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setTempColumns((prev) => [...prev, col.key]);
                            } else {
                              setTempColumns((prev) =>
                                prev.filter((c) => c !== col.key)
                              );
                            }
                          }}
                          className="border border-[#B5B5B5] shadow-[0px_4px_4px_0px_#BBBBBB]"
                        />

                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Vertical Divider */}
                <div className="w-px bg-[#e5edf9]"></div>

                {/* Selected Columns */}
                <div className="w-1/2">
                  <h3 className="font-normal text-black text-[16px] mb-0">
                    Selected Columns
                  </h3>
                  <div className="text-[10px] text-black font-ligh mb-1.5 mt-[-6px]">
                    Drag to Reorder
                  </div>
                  <div className="space-y-1 max-h-64 overflow-y-auto  ">
                    {tempColumns.map((colKey, idx) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <span
                          key={colKey}
                          className="flex w-fit gap-2 text-black border border-[#e3e3e3] font-normal text-[10px] items-center px-2 rounded-full cursor-move"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData(
                              "text/plain",
                              idx.toString()
                            );
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const fromIdx = Number(
                              e.dataTransfer.getData("text/plain")
                            );
                            const toIdx = idx;
                            if (fromIdx === toIdx) return;
                            setTempColumns((prev) => {
                              const updated = [...prev];
                              const [removed] = updated.splice(fromIdx, 1);
                              updated.splice(toIdx, 0, removed);
                              return updated;
                            });
                          }}
                        >
                          <span className="cursor-move">{col?.label}</span>
                          <button
                            onClick={() =>
                              setTempColumns((prev) =>
                                prev.filter((c) => c !== colKey)
                              )
                            }
                            className="text-[#A7A7A7] text-[8px]"
                          >
                            ✕
                          </button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-2 mt-4 px-4 pb-2">
                <button
                  className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                  onClick={() => setShowColumnModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  onClick={() => {
                    setSelectedColumns(tempColumns);
                    setShowColumnModal(false);
                  }}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Table Footer */}
        <div className="bg-white dark:bg-gray-800 px-4 py-2 flex items-center justify-between  dark:border-[#e5e5e5] sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center flex-start  gap-3">
            <div className="text-[#5C5C5C] font-thin text-xs">
              Showing {startIndex + 1}-{endIndex} of{" "}
              {reimbursementRecords.length} entries
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3">
                Entries per page:
              </span>
              <div className="relative">
                <button
                  onClick={() =>
                    setIsEntriesDropdownOpen(!isEntriesDropdownOpen)
                  }
                  className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-[#5C5C5C] font-light text-xs hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  <span>{itemsPerPage}</span>
                  <svg
                    className={`w-3.5 h-3.5  font-thin text-[#5C5C5C] transform transition-transform ${
                      isEntriesDropdownOpen ? "rotate-180" : ""
                    }`}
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
                </button>
                {isEntriesDropdownOpen && (
                  <div className="absolute right-0 mt-1.5 w-12 bg-white dark:bg-gray-800 rounded-sm shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                    <div className="py-1">
                      {[10, 20, 50, 100, 200].map((value) => (
                        <button
                          key={value}
                          onClick={() => {
                            setItemsPerPage(value);
                            setIsEntriesDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${
                            itemsPerPage === value
                              ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                              : "text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-xs cursor-pointer text-[#5C5C5C] dark:text-[#5C5C5C] flex justify-center items-center text-center bg-white dark:bg-gray-800 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <p className="text-xs font-light text-black">1 of 1</p>
            <button
              onClick={() =>
                setCurrentPage(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] flex justify-center cursor-pointer items-center text-center bg-white dark:bg-gray-800 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReimbursementList;
