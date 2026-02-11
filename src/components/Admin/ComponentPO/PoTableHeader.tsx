"use client";
import React, { useState, useMemo, useEffect } from "react";
import Pagination from "../../TableComponent/pagination";
import { usePurchaseOrders } from "@/hooks/usePO";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/hooks/usePermissions";
import { PO, edit, full_access, view, create } from "@/utils/routerConstant ";
import ColumnCustomizer from "@/components/Customize col and search/CustomizeColumn";
import SearchHeader from "@/components/Customize col and search/SearchHeader";

interface TableRow {
  date: string;
  poNumber: string;
  project: string;
  client: string;
  circle: string;
  poDate: string;
  quantity: number;
  validFrom: string | null;
  validTo: string | null;
  location: string | null;
  originalData?: any;
}

type SortField =
  | "date"
  | "poNumber"
  | "project"
  | "client"
  | "circle"
  | "poDate"
  | "quantity"
  | "validFrom"
  | "validTo"
  | "location";
type SortDirection = "asc" | "desc";

export default function Table() {
  const router = useRouter();
  const { hasPermission } = usePermissions();

  const canEdit = hasPermission(PO, edit);
  const hasFullAccess = hasPermission(PO, full_access);
  const canView = hasPermission(PO, view);
  const canCreate = hasPermission(PO, create);

  // Define all available columns based on API response
  const allColumns = [
    { key: "date", label: "Date" },
    { key: "poNumber", label: "PO Number" },
    { key: "project", label: "Project" },
    { key: "client", label: "Client" },
    { key: "circle", label: "Circle" },
    { key: "poDate", label: "PO Date" },
    { key: "quantity", label: "Quantity" },
    { key: "validFrom", label: "Valid From" },
    { key: "validTo", label: "Valid To" },
    { key: "location", label: "Location" },
  ];

  // State for selected columns - start with default columns from API
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "date",
    "poNumber",
    "project",
    "client",
    "circle",
    "poDate",
    "quantity",
  ]);
  const [showColumnModal, setShowColumnModal] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  // Sorting state
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Use React Query hook with pagination
  const {
    data: poData,
    isLoading,
    error,
  } = usePurchaseOrders({
    page: currentPage,
    limit: pageSize,
    enabled: canView,
  });

  // Extract data from API response
  const apiData = poData?.data;
  const purchaseOrders = apiData?.purchase_orders || [];
  const defaultColumns = apiData?.default_columns || [];
  const totalRecords = apiData?.total_count || 0;
  const totalPages = apiData?.total_pages || 1;
  const serverPage = apiData?.page || 1;
  const serverPageSize = apiData?.page_size || 10;

  // Initialize selectedColumns with default columns from API if available
  useEffect(() => {
    if (defaultColumns.length > 0) {
      // Map API default columns to our column keys
      const mappedColumns = defaultColumns.map((col) => {
        switch (col) {
          case "po_number":
            return "poNumber";
          case "valid_from":
            return "validFrom";
          case "valid_to":
            return "validTo";
          default:
            return col;
        }
      });
      setSelectedColumns(mappedColumns);
    }
  }, [defaultColumns]);

  // Map API data to TableRow[]
// In Table.tsx, update the tableData mapping:
const tableData: TableRow[] = purchaseOrders.map((item: any) => ({
  date: item.created_at?.split("T")[0] || "",
  poNumber: item.po_number || "",
  project: item.project?.name || "-",
  client: item.client?.name || "-",
  circle: Array.isArray(item.circle)
    ? item.circle.map((c: any) => c.code || c.name).join(", ")
    : "-",
  poDate: item.po_date || "",
  quantity: item.quantity || 0,
  validFrom: item.valid_from || null,
  validTo: item.valid_to || null,
  location: item.location || null,
  is_milestone: item.is_milestone_po, // This line is fine
  originalData: {
    ...item,
    // Ensure circles is always an array in originalData
    circles: Array.isArray(item.circles) 
      ? item.circles 
      : item.circle 
        ? [item.circle]
        : [],
    // Make sure is_milestone_po is included
    is_milestone_po: item.is_milestone_po || false, // Add this line
  },
}));

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // New field, default to ascending
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Sortable header component
  const SortableHeader: React.FC<{
    field: SortField;
    children: React.ReactNode;
  }> = ({ field, children }) => (
    <th
      className="px-2 text-left text-sm 2xl:text-base  font-normal text-[#2D2D2D] dark:text-[#e3e3e3] "
      onClick={() => handleSort(field)}
    >
      <div className="flex cursor-pointer items-center space-x-0.5">
        <span className="align-middle ">{children}</span>
        <span className="flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-[#2d2d2d] hover:text-black text-[10px] font-medium 2xl:text-xs"
          >
            <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
          </svg>
        </span>
      </div>
    </th>
  );
  const ShimmerTable = () => (
    <tr>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
      </td>
      <td className="px-6 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
      </td>
    </tr>
  );

  // Apply client-side search filter and sorting (on already paginated data)
  const filteredAndSortedData = useMemo(() => {
    // First apply search filter
    let filtered = tableData;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = tableData.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(query)
        )
      );
    }

    // Then apply sorting if sortField is set
    if (!sortField) return filtered;

    const sorted = [...filtered];
    const dir = sortDirection === "asc" ? 1 : -1;

    sorted.sort((a, b) => {
      let aVal, bVal;

      switch (sortField) {
        case "date":
          aVal = a.date || "";
          bVal = b.date || "";
          break;
        case "poNumber":
          aVal = a.poNumber || "";
          bVal = b.poNumber || "";
          break;
        case "project":
          aVal = a.project || "";
          bVal = b.project || "";
          break;
        case "client":
          aVal = a.client || "";
          bVal = b.client || "";
          break;
        case "circle":
          aVal = a.circle || "";
          bVal = b.circle || "";
          break;
        case "poDate":
          aVal = a.poDate || "";
          bVal = b.poDate || "";
          break;
        case "quantity":
          aVal = a.quantity || 0;
          bVal = b.quantity || 0;
          break;
        case "validFrom":
          aVal = a.validFrom || "";
          bVal = b.validFrom || "";
          break;
        case "validTo":
          aVal = a.validTo || "";
          bVal = b.validTo || "";
          break;
        case "location":
          aVal = a.location || "";
          bVal = b.location || "";
          break;
        default:
          aVal = "";
          bVal = "";
      }

      // Handle string comparison
      if (typeof aVal === "string" && typeof bVal === "string") {
        return aVal.localeCompare(bVal) * dir;
      }

      // Handle number comparison
      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * dir;
      }

      return String(aVal).localeCompare(String(bVal)) * dir;
    });

    return sorted;
  }, [tableData, searchQuery, sortField, sortDirection]);

  // Filter displayed columns based on selection
  const displayedColumns = allColumns.filter((col) =>
    selectedColumns.includes(col.key)
  );
const handleViewClick = (row: any) => {
  if (!canView && !hasFullAccess) {
    alert("You don't have permission to view purchase orders");
    return;
  }

  // Store circle data properly as an array
  const viewData = {
    ...row.originalData,
    is_milestone_po: row.originalData.is_milestone_po || false, // Ensure this is included
    circles: Array.isArray(row.originalData.circle) 
      ? row.originalData.circle 
      : row.originalData.circle 
        ? [row.originalData.circle]
        : [],
  };

  sessionStorage.setItem("viewPOData", JSON.stringify(viewData));
  sessionStorage.setItem("isViewMode", "true");
  router.push("/admin/po/PoForm");
};

const handleEditClick = (row: any) => {
  if (!canEdit && !hasFullAccess) {
    alert("You don't have permission to edit purchase orders");
    return;
  }

  // Store circle data properly as an array
  const editData = {
    ...row.originalData,
    is_milestone_po: row.originalData.is_milestone_po || false, // Ensure this is included
    circles: Array.isArray(row.originalData.circle) 
      ? row.originalData.circle 
      : row.originalData.circle 
        ? [row.originalData.circle]
        : [],
  };

  sessionStorage.setItem("editPOData", JSON.stringify(editData));
  sessionStorage.setItem("isEditMode", "true");
  router.push("/admin/po/PoForm");
};

const handleDuplicateClick = (row: any) => {
  if (!canCreate && !hasFullAccess) {
    alert("You don't have permission to duplicate purchase orders");
    return;
  }

  const duplicateData = {
    ...row.originalData,
    po_number: "",
    is_milestone_po: row.originalData.is_milestone_po || false, // Ensure this is included
    circles: Array.isArray(row.originalData.circle) 
      ? row.originalData.circle 
      : row.originalData.circle 
        ? [row.originalData.circle]
        : [],
  };

  sessionStorage.setItem("duplicatePOData", JSON.stringify(duplicateData));
  sessionStorage.setItem("isDuplicateMode", "true");
  router.push("/admin/po/PoForm");
};

  const handleRowClick = (row: any) => {
    if (canEdit || hasFullAccess) {
      handleViewClick(row);
    }
  };

  // Highlight search matches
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

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  return (
    <>
      <div className="border border-[#f1f1f1] ">
        <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-1">
          <thead className="bg-[#Eaeaea]/60">
            <tr>
              {/* Customize column button */}
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                <button onClick={() => setShowColumnModal(true)}>
                  <img
                    src="/images/icon/customize-icon.svg"
                    alt="customize-icon"
                    className="w-3 h-3 cursor-pointer"
                  />
                </button>
              </th>

              {/* Dynamic column headers */}
              {displayedColumns.map((col) => (
                <SortableHeader key={col.key} field={col.key as SortField}>
                  {col.label}
                </SortableHeader>
              ))}

              {/* Action column header */}
              {(canEdit || canCreate || hasFullAccess) && (
                <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                  Action
                </th>
              )}

              {/* Search column header */}
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                <SearchHeader
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {!canView && !hasFullAccess ? (
              <tr>
                <td
                  colSpan={displayedColumns.length + 3}
                  className="px-4 py-8 text-center text-[#5C5C5C]"
                >
                  <div className="flex flex-col items-center justify-center">
                    <svg
                      className="w-12 h-12 text-[#5C5C5C] mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                    <p className="text-base font-medium text-[#5C5C5C]">
                      You don't have permission to view purchase orders data
                    </p>
                    <p className="text-sm text-[#5C5C5C] mt-1">
                      Contact your administrator for access
                    </p>
                  </div>
                </td>
              </tr>
            ) : isLoading ? (
              Array.from({ length: 15 }).map((_, index) => (
                <ShimmerTable key={index} />
              ))
            ) : filteredAndSortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    displayedColumns.length + (canEdit || hasFullAccess ? 2 : 1)
                  }
                  className="text-center py-8"
                >
                  <div className="flex flex-col items-center justify-center">
                    <p className="text-sm 2xl:text-base font-medium text-gray-500">
                      {searchQuery
                        ? "No purchase orders found matching your search"
                        : "No purchase orders found"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredAndSortedData.map((row, index) => (
                <tr
                  key={index}
                  className={`border-b border-[#f1f1f1] ${canEdit || hasFullAccess ? "hover:bg-gray-50 cursor-pointer" : ""}`}
                  onClick={() =>
                    (canEdit || hasFullAccess) && handleRowClick(row)
                  }
                >
                  <td className="pl-2"></td>
                  {displayedColumns.map((col) => (
                    <td
                      key={col.key}
                      className="px-2 text-sm 2xl:text-base text-[#5c5c5c] font-normal"
                    >
                      {highlightMatch(String(row[col.key as keyof TableRow]))}
                    </td>
                  ))}

                  <td className="pl-2 flex items-center gap-2">
                    {(canEdit || hasFullAccess) && (
                      <button
                        className="text-[#5c5c5c] dark:text-slate-400 text-sm 2xl:text-base font-normal hover:underline transition-colors duration-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditClick(row);
                        }}
                      >
                        Edit
                      </button>
                    )}
                    {(canCreate || hasFullAccess) && (
                      <span className="text-gray-300">|</span>
                    )}
                    {(canCreate || hasFullAccess) && (
                      <button
                        className="text-[#5c5c5c] dark:text-slate-400 text-sm 2xl:text-base font-normal hover:underline transition-colors duration-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateClick(row);
                        }}
                      >
                        <img
                          src="/images/icon/duplicate.svg"
                          alt="duplicate-icon"
                          className="w-5 h-5 cursor-pointer"
                        />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {filteredAndSortedData.length > 0 && canView && (
          <Pagination
            currentPage={serverPage}
            totalCount={totalRecords}
            pageSize={serverPageSize}
            totalPages={totalPages}
            isLoading={isLoading}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>

      {/* Column Customization Modal */}
      <ColumnCustomizer
        showModal={showColumnModal}
        setShowModal={setShowColumnModal}
        allColumns={allColumns}
        selectedColumns={selectedColumns}
        setSelectedColumns={setSelectedColumns}
      />
    </>
  );
}
