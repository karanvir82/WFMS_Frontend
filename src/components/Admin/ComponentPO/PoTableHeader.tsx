"use client";
import React from "react";
import { useState } from "react";
import Pagination from "./Pagination";
import { usePurchaseOrders } from "@/hooks/usePO";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/hooks/usePermissions";
import { PO, edit, full_access, view, create } from "@/utils/routerConstant ";

interface TableRow {
  date: string;
  poNumber: string;
  project: string;
  client: string;
  circle: string;
  poDate: string;
  quantity: number;
  // amount: string;
  originalData?: any;
}

export default function Table() {
  const router = useRouter();
  const { hasPermission } = usePermissions();

  const canEdit = hasPermission(PO, edit);
  const hasFullAccess = hasPermission(PO, full_access);
  const canView = hasPermission(PO, view);
  const canCreate = hasPermission(PO, create);

  const tableHeaders = [
    { key: "date", label: "Date" },
    { key: "poNumber", label: "PO Number" },
    { key: "project", label: "Project" },
    { key: "client", label: "Client" },
    { key: "circle", label: "Circle" },
    { key: "poDate", label: "PO Date" },
    { key: "quantity", label: "Quantity" },
    // { key: "amount", label: "PO Value/Amount" },
  ];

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
        // amount: item.po_value || "-",
        originalData: item,
      }))
    : [];

  const totalEntries = tableData.length;
  const totalPages = Math.ceil(totalEntries / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalEntries);
  const currentData = tableData.slice(startIndex, endIndex);

  // Handle edit/update click
  const handleEditClick = (row: any) => {
    if (!canEdit && !hasFullAccess) {
      alert("You don't have permission to edit purchase orders");
      return;
    }

    // Store the PO data to be edited in sessionStorage
    sessionStorage.setItem("editPOData", JSON.stringify(row.originalData));
    sessionStorage.setItem("isEditMode", "true");

    // Navigate to the PO form page
    router.push("/admin/po/PoForm");
  };

  // Handle duplicate click
  // In your Table component, update the duplicate handler
  const handleDuplicateClick = (row: any) => {
    if (!canCreate && !hasFullAccess) {
      alert("You don't have permission to duplicate purchase orders");
      return;
    }

    // Store the PO data for duplication in sessionStorage
    // Clear the PO number for duplication
    const duplicateData = {
      ...row.originalData,
      po_number: "", // Clear PO number for duplicate
    };

    sessionStorage.setItem("duplicatePOData", JSON.stringify(duplicateData));
    sessionStorage.setItem("isDuplicateMode", "true");

    // Navigate to the PO form page
    router.push("/admin/po/PoForm");
  };
  // Handle row click (only if user has edit permission)
  const handleRowClick = (row: any) => {
    if (canEdit || hasFullAccess) {
      handleEditClick(row);
    }
  };

  return (
    <div className="border border-[#e3e3e3]">
      {error && (
        <p className="p-4 text-sm text-red-500">
          {error.message || "Error fetching data"}
        </p>
      )}
      <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
        <thead className="bg-[#F4F8FB] dark:bg-gray-700">
          <tr>
            <th className="pl-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">
              <img
                src="/images/icon/customize-icon.svg"
                alt="customize-icon"
                className="w-3 h-3 cursor-pointer"
              />
            </th>
            {tableHeaders.map((col) => (
              <th
                key={col.key}
                className="px-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 cursor-pointer"
              >
                <div className="flex items-center gap-1">
                  <span>{col.label}</span>
                  <span className="text-[10px] text-gray-400">&#8597;</span>
                </div>
              </th>
            ))}
            {(canEdit || canCreate || hasFullAccess) && (
              <th className="pl-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">
                Action
              </th>
            )}
            <th className="px-2 w-20 text-left text-xs font-medium text-gray-500 dark:text-gray-300 relative">
              <div className="flex items-center gap-1">
                <svg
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
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <td className="pl-2"></td>
          {!canView && !hasFullAccess ? (
            <tr>
              <td
                colSpan={tableHeaders.length + 3}
                className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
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
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    You don't have permission to view purchase orders data
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Contact your administrator for access
                  </p>
                </div>
              </td>
            </tr>
          ) : isLoading ? (
            <tr>
              <td
                colSpan={
                  tableHeaders.length + (canEdit || hasFullAccess ? 2 : 1)
                }
                className="text-center py-8"
              >
                <span className="text-sm text-gray-500">
                  Loading table data...
                </span>
              </td>
            </tr>
          ) : (
            tableData.map((row, index) => (
              <tr
                key={index}
                className={`border-t border-gray-200 ${canEdit || hasFullAccess ? "hover:bg-gray-50 cursor-pointer" : ""}`}
                onClick={() =>
                  (canEdit || hasFullAccess) && handleRowClick(row)
                }
              >
                <td className="pl-2"></td>
                {tableHeaders.map((col) => (
                  <td key={col.key} className="px-2 text-xs text-gray-700">
                    {row[col.key as keyof TableRow]}
                  </td>
                ))}

                <td className="pl-2 flex items-center gap-2">
                  {(canEdit || hasFullAccess) && (
                    <button
                      className="text-gray-700 dark:text-slate-400 text-[12px] hover:underline transition-colors duration-200"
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
                      className="text-gray-700 dark:text-slate-400 text-[12px] hover:underline transition-colors duration-200"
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
    </div>
  );
}
