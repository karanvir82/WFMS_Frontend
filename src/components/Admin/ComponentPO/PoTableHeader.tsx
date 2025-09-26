"use client";
import React from "react";
import { useSession } from "next-auth/react";
import { mockTableData } from "./TableData"; // import mock data
import { useState, useEffect } from "react";
import Pagination from "./Pagination";

interface TableRow {
  date: string;
  poNumber: string;
  project: string;
  client: string;
  circle: string;
  poDate: string;
  quantity: number;
  amount: string;
}
interface APIResponse {
  code: number;
  message: string;
  data: string | null;
  success: boolean;
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address: string | null;
  is_active: number;
}

interface Project {
  id: number;
  name: string;
  client?: {
    id: number;
    company_name: string;
    display_name: string;
  };
  circle?: Array<{
    id: number;
    code: string;
    name: string;
  }>;
  // optional types with activities (matches shape used elsewhere)
  type?: Array<{
    id?: number;
    name: string;
    activity?: Array<{
      id?: number;
      name: string;
    }>;
  }>;
}

interface Circle {
  id: number;
  code: string;
  name: string;
}

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";

export default function Table() {
  // Table header config
  const { data: session, status: sessionStatus } = useSession();

  const tableHeaders = [
    { key: "date", label: "Date" },
    { key: "poNumber", label: "PO Number" },
    { key: "project", label: "Project" },
    { key: "client", label: "Client" },
    { key: "circle", label: "Circle" },
    { key: "poDate", label: "PO Date" },
    { key: "quantity", label: "Quantity" },
    { key: "amount", label: "PO Value/Amount" },
  ];

  const [data, setData] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const totalEntries = data.length;
  const totalPages = Math.ceil(totalEntries / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalEntries);
  const currentData = data.slice(startIndex, endIndex);

  useEffect(() => {
    const fetchData = async () => {
      if (sessionStatus === "loading" || !session) return;

      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${BASE_URL}/po/all`, {
          headers: {
            Authorization: `Bearer ${session?.accessToken || ""}`,
            "Content-Type": "application/json",
          },
        });
        const json = await res.json();

        if (json.success && Array.isArray(json.data)) {
          const mappedData: TableRow[] = json.data.map((item: any) => ({
            date: item.created_at || "",
            poNumber: item.po_number || "",
            project: item.project_id || "",
            client: item.client_id || "",
            circle: item.circle_id || "",
            poDate: item.po_date || "",
            quantity: item.quantity || 0, // <-- FIXED
            amount: item.po_value || "",
          }));

          setData(mappedData);
        } else {
          setError(json.message || "Failed to fetch data");
        }
      } catch (err) {
        setError("Something went wrong while fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session]);
  // If itemsPerPage or totalPages changes, ensure currentPage is within range
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages || 1);
    }
  }, [itemsPerPage, totalPages]);

  return (
    <div className="border border-[#e3e3e3]">
      {loading && <p className="p-4 text-sm">Loading...</p>}
      {error && <p className="p-4 text-sm text-red-500">{error}</p>}

      {!loading && !error && (
        <>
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
              {currentData.map((row, index) => (
                <tr key={index} className="border-t border-gray-200">
                  <td className="pl-2"></td>
                  {tableHeaders.map((col) => (
                    <td key={col.key} className="px-2 text-xs text-gray-700">
                      {row[col.key as keyof TableRow]}
                    </td>
                  ))}
                  <td></td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setCurrentPage={setCurrentPage}
            setItemsPerPage={setItemsPerPage}
            totalEntries={totalEntries}
          />
        </>
      )}
    </div>
  );
}
