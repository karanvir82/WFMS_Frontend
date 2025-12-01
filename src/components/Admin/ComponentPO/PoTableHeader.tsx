"use client";
import React, { useState, useMemo } from "react";
import Pagination from "./Pagination";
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
  originalData?: any;
}

export default function Table() {
  const router = useRouter();
  const { hasPermission } = usePermissions();

  const canEdit = hasPermission(PO, edit);
  const hasFullAccess = hasPermission(PO, full_access);
  const canView = hasPermission(PO, view);
  const canCreate = hasPermission(PO, create);

  // Define all available columns
  const allColumns = [
    { key: "date", label: "Date" },
    { key: "poNumber", label: "PO Number" },
    { key: "project", label: "Project" },
    { key: "client", label: "Client" },
    { key: "circle", label: "Circle" },
    { key: "poDate", label: "PO Date" },
    { key: "quantity", label: "Quantity" },
  ];

  // State for selected columns
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    allColumns.map((col) => col.key)
  );
  const [showColumnModal, setShowColumnModal] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Use React Query hook
  const { data: poData, isLoading, error } = usePurchaseOrders();

  // Map API data to TableRow[]
  const tableData: TableRow[] = Array.isArray(poData?.data)
    ? poData.data.map((item: any) => ({
        date: item.created_at?.split("T")[0] || "",
        poNumber: item.po_number || "",
        project: item.project?.name || "N/A",
        client: item.client?.name || "N/A",
        circle: item.circle?.name || "N/A",
        poDate: item.po_date || "",
        quantity: item.quantity || 0,
        originalData: item,
      }))
    : [];

  // Apply search filter
  const filteredData = useMemo(() => {
    if (!searchQuery) return tableData;

    const query = searchQuery.toLowerCase();
    return tableData.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(query)
      )
    );
  }, [tableData, searchQuery]);

  const totalEntries = filteredData.length;
  const totalPages = Math.ceil(totalEntries / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalEntries);
  const currentData = filteredData.slice(startIndex, endIndex);

  // Filter displayed columns based on selection
  const displayedColumns = allColumns.filter((col) =>
    selectedColumns.includes(col.key)
  );

  const handleViewClick = (row: any) => {
    if (!canView && !hasFullAccess) {
      alert("You don't have permission to view purchase orders");
      return;
    }

    sessionStorage.setItem("viewPOData", JSON.stringify(row.originalData));
    sessionStorage.setItem("isViewMode", "true");
    router.push("/admin/po/PoForm");
  };

  const handleEditClick = (row: any) => {
    if (!canEdit && !hasFullAccess) {
      alert("You don't have permission to edit purchase orders");
      return;
    }

    sessionStorage.setItem("editPOData", JSON.stringify(row.originalData));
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

  return (
    <>
      <div className="border border-[#e3e3e3] overflow-x-auto">
        <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
          <thead className="bg-[#Eaeaea]/60">
            <tr>
              {/* Customize column button */}
              <th className="pl-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">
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
                <th
                  key={col.key}
                  className="px-2 text-left text-base font-normal text-[#2d2d2d] dark:text-gray-300 cursor-pointer"
                >
                  <div className="flex items-center gap-1">
                    <span>{col.label}</span>
                    <span className="text-[12px] text-[#2d2d2d] hover:text-black">
                      &#8597;
                    </span>
                  </div>
                </th>
              ))}

              {/* Action column header */}
              {(canEdit || canCreate || hasFullAccess) && (
                <th className="pl-2 text-left text-base font-normal text-[#2d2d2d] dark:text-gray-300">
                  Action
                </th>
              )}

              {/* Search column header */}
              <th className="px-2 w-20 text-left text-base font-normal text-[#2D2D2D]">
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
              <tr>
                <td
                  colSpan={
                    displayedColumns.length + (canEdit || hasFullAccess ? 2 : 1)
                  }
                  className="text-center py-8"
                >
                  <span className="text-base text-[#5c5c5c">
                    Loading table data...
                  </span>
                </td>
              </tr>
            ) : currentData.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    displayedColumns.length + (canEdit || hasFullAccess ? 2 : 1)
                  }
                  className="text-center py-8"
                >
                  <div className="flex flex-col items-center justify-center">
                    <svg
                      className="w-12 h-12 text-gray-400 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-base font-medium text-gray-500">
                      {searchQuery
                        ? "No purchase orders found matching your search"
                        : "No purchase orders found"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              tableData.map((row, index) => (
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
                      className="px-2 text-base text-[#5c5c5c] font-normal"
                    >
                      {highlightMatch(String(row[col.key as keyof TableRow]))}
                    </td>
                  ))}

                  <td className="pl-2 flex items-center gap-2">
                    {(canEdit || hasFullAccess) && (
                      <button
                        className="text-[#5c5c5c] dark:text-slate-400 text-base font-normal hover:underline transition-colors duration-200"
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
                        className="text-[#5c5c5c] dark:text-slate-400 text-base font-normal hover:underline transition-colors duration-200"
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

        {/* {currentData.length > 0 && canView && (
          <Pagination
            currentPage={currentPage}
            totalCount={totalEntries}
            pageSize={itemsPerPage}
            totalPages={totalPages}
            isLoading={isLoading}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setItemsPerPage(newSize);
              setCurrentPage(1);
            }}
          />
        )} */}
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
