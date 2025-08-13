"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
// import { Session } from 'next-auth';
declare module "next-auth" {
  interface Session {
    accessToken: string;
    refreshToken?: string;
    // user: {
    //     id: string;
    //     name: string | null;
    //     email: string | null;
    //     image: string | null;
    // };
  }
}
interface Circle {
  id: number;
  name: string;
  code: string;
  is_active: number;
  created_by?: {
    id: number;
    name: string;
  };
  created_at: string;
}

type SortField = "id" | "name" | "code";
type SortDirection = "asc" | "desc";
type FilterStatus = "all" | "active" | "inactive";
type FormMode = "create" | "view" | "edit";

// Base URL
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";

const CircleList: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSideFormOpen, setIsSideFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [filteredCircles, setFilteredCircles] = useState<Circle[]>([]);
  const [sortedCircles, setSortedCircles] = useState<Circle[]>([]);
  const [isLoadingCircles, setIsLoadingCircles] = useState(false);
  const [circleError, setCircleError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");

  const itemsPerPage = 10;

  // API Helper Functions
  const getAuthHeaders = () => {
    const token = session?.accessToken;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const refreshAccessToken = async () => {
    try {
      if (!session?.refreshToken) throw new Error("No refresh token available");
      const response = await fetch(`${BASE_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      });

      if (!response.ok) throw new Error("Failed to refresh token");
      const data = await response.json();
      // Update session with new token (handled by NextAuth callbacks)
      return data.access_token;
    } catch (error) {
      console.error("Error refreshing token:", error);
      setCircleError("Session expired. Please log in again.");
      setTimeout(() => router.push("/"), 2000);
      return null;
    }
  };

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token) throw new Error("No access token available");

      const headers = { ...getAuthHeaders(), ...options.headers };
      let response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          headers.Authorization = `Bearer ${newToken}`;
          response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers,
          });
        }
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "API request failed");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  const openSideForm = (mode: FormMode, circle?: Circle) => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to perform this action.");
      return;
    }
    setFormMode(mode);
    setSelectedCircle(circle || null);
    setIsSideFormOpen(true);
  };

  const closeSideForm = () => {
    setIsSideFormOpen(false);
    setSelectedCircle(null);
    setFormMode("create");
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleStatusDropdown = () => {
    setIsStatusDropdownOpen(!isStatusDropdownOpen);
  };

  const handleStatusFilter = (status: FilterStatus) => {
    setFilterStatus(status);
    setIsStatusDropdownOpen(false);
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    const newDirection: SortDirection =
      sortField === field && sortDirection === "asc" ? "desc" : "asc";
    setSortField(field);
    setSortDirection(newDirection);
  };

  const sortCircles = (circlesToSort: Circle[]) => {
    return [...circlesToSort].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case "id":
          aValue = a.id;
          bValue = b.id;
          break;
        case "name":
          aValue = a.name?.toLowerCase() || "";
          bValue = b.name?.toLowerCase() || "";
          break;
        case "code":
          aValue = a.code?.toLowerCase() || "";
          bValue = b.code?.toLowerCase() || "";
          break;
        default:
          aValue = "";
          bValue = "";
      }

      if (sortField === "id") {
        aValue = Number(aValue);
        bValue = Number(bValue);
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  };

  const handleImport = () => {
    console.log("Import clicked");
    setIsMenuOpen(false);
  };

  const toggleActionMenu = (circleId: number) => {
    setActionMenuOpen(actionMenuOpen === circleId ? null : circleId);
  };

  const filterCircles = (circlesToFilter: Circle[]) => {
    if (filterStatus === "all") {
      return circlesToFilter;
    } else if (filterStatus === "active") {
      return circlesToFilter.filter((circle) => circle.is_active === 1);
    } else {
      return circlesToFilter.filter((circle) => circle.is_active === 0);
    }
  };

  const handleExport = () => {
    console.log("Export clicked");
    setIsMenuOpen(false);
  };

  const handleCreateCircle = async (formData: {
    name: string;
    code: string;
  }) => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to create a circle.");
      return;
    }
    setIsProcessing(true);

    try {
      const circleData = {
        name: formData.name,
        code: formData.code,
      };

      const response = await apiCall("/circle/create", {
        method: "POST",
        body: JSON.stringify(circleData),
      });

      if (response.success) {
        await fetchCircles();
        closeSideForm();
        alert("Circle created successfully");
      } else {
        throw new Error(response.message || "Failed to create circle");
      }
    } catch (error) {
      alert(
        "Error creating circle: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
      console.error("Create circle error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCircleAction = async (action: string, circleId: number) => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to perform this action.");
      return;
    }
    setActionMenuOpen(null);

    if (action === "View") {
      await handleViewCircle(circleId);
    } else if (action === "Edit") {
      await handleEditCircle(circleId);
    } else if (action === "Delete") {
      setSelectedCircle(circles.find((c) => c.id === circleId) || null);
      setDeleteConfirmOpen(true);
    }
  };

  const handleViewCircle = async (circleId: number) => {
    setIsProcessing(true);
    try {
      const response = await apiCall(`/circle/${circleId}`);

      if (response.success && response.data) {
        openSideForm("view", response.data);
      } else {
        throw new Error(response.message || "Failed to fetch circle");
      }
    } catch (error) {
      alert(
        "Error fetching circle details: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
      console.error("View circle error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEditCircle = async (circleId: number) => {
    setIsProcessing(true);
    try {
      const response = await apiCall(`/circle/${circleId}`);

      if (response.success && response.data) {
        openSideForm("edit", response.data);
      } else {
        throw new Error(response.message || "Failed to fetch circle");
      }
    } catch (error) {
      alert(
        "Error fetching circle details: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
      console.error("Edit circle error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteCircle = async (circleId: number) => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to delete a circle.");
      return;
    }
    setIsProcessing(true);

    try {
      const response = await apiCall(`/circle/${circleId}`, {
        method: "DELETE",
      });

      if (response.success) {
        await fetchCircles();
        setDeleteConfirmOpen(false);
        setSelectedCircle(null);
        alert("Circle deleted successfully");
      } else {
        throw new Error(response.message || "Failed to delete circle");
      }
    } catch (error) {
      alert(
        "Error deleting circle: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
      console.error("Delete circle error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateCircle = async (updatedData: Partial<Circle>) => {
    if (!selectedCircle || sessionStatus !== "authenticated") return;

    setIsProcessing(true);

    try {
      const circleData = {
        name: updatedData.name || selectedCircle.name,
        code: updatedData.code || selectedCircle.code,
        is_active: updatedData.is_active ?? selectedCircle.is_active,
      };

      const response = await apiCall(`/circle/${selectedCircle.id}`, {
        method: "PUT",
        body: JSON.stringify(circleData),
      });

      if (response.success) {
        await fetchCircles();
        closeSideForm();
        alert("Circle updated successfully");
      } else {
        throw new Error(response.message || "Failed to update circle");
      }
    } catch (error) {
      alert(
        "Error updating circle: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
      console.error("Update circle error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getFormTitle = () => {
    switch (formMode) {
      case "create":
        return "Create Circle";
      case "view":
        return "View Circle";
      case "edit":
        return "Edit Circle";
      default:
        return "Circle";
    }
  };

  // Fetch circles from API
  const fetchCircles = async () => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to fetch circles.");
      return;
    }
    setIsLoadingCircles(true);
    setCircleError(null);

    try {
      const response = await apiCall("/circle/all");

      if (response.success && response.data) {
        setCircles(response.data.circles || []);
        setFilteredCircles(response.data.circles || []);
        setSortedCircles(response.data.circles || []);
        setTotalEntries(response.data.total_records || 0);
      } else {
        throw new Error(response.message || "Failed to fetch circles");
      }
    } catch (err) {
      setCircleError(
        err instanceof Error ? err.message : "Circles API is not responding"
      );
      setCircles([]);
      setFilteredCircles([]);
      setSortedCircles([]);
    } finally {
      setIsLoadingCircles(false);
    }
  };

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchCircles();
    } else if (sessionStatus === "unauthenticated") {
      setCircleError("Please log in to view circles.");
    }
  }, [sessionStatus]);

  useEffect(() => {
    const filtered = filterCircles(circles);
    setFilteredCircles(filtered);
    setTotalEntries(filtered.length);
    setCurrentPage(1);
  }, [circles, filterStatus]);

  useEffect(() => {
    setSortedCircles(sortCircles(filteredCircles));
  }, [filteredCircles, sortField, sortDirection]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isMenuOpen && !target.closest(".main-menu")) {
        setIsMenuOpen(false);
      }
      if (isStatusDropdownOpen && !target.closest(".status-dropdown")) {
        setIsStatusDropdownOpen(false);
      }
      if (actionMenuOpen && !target.closest(".action-menu")) {
        setActionMenuOpen(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen, isStatusDropdownOpen, actionMenuOpen]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedCircles.length);
  const currentCircles = sortedCircles.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedCircles.length / itemsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const SortableHeader: React.FC<{
    field: SortField;
    children: React.ReactNode;
  }> = ({ field, children }) => (
    <th
      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        <div className="flex flex-col">
          <span className="font-normal text-[10px] ml-[1px] pb-[2px]">
            &#8597;
          </span>
        </div>
      </div>
    </th>
  );

  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-300">
          Please log in to view circles.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleStatusDropdown}
              className="flex items-center space-x-2 text-xl font-semibold text-gray-900 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>Circle List</span>
              <svg
                className="w-4 h-4 text-gray-600"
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

            {isStatusDropdownOpen && (
              <div className="absolute left-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    onClick={() => handleStatusFilter("all")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      filterStatus === "all"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => handleStatusFilter("active")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      filterStatus === "active"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Active
                  </button>
                  <button
                    onClick={() => handleStatusFilter("inactive")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      filterStatus === "inactive"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Inactive
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button className="pl-2 pr-1.5 py-0.5 border border-[#E5E5E5] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-xs gap-1">
            <span>Add Filter</span>
            <span className="bg-white text-[#5C5C5C] dark:bg-gray-600 text-[10px] w-3 h-3 flex items-center justify-center rounded-sm">
              +
            </span>
          </button>
          <button
            onClick={() => openSideForm("create")}
            className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs"
          >
            <span>New</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>

          <div className="relative main-menu">
            <button
              onClick={toggleMenu}
              className="px-1.5 py-1 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    onClick={handleImport}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Import
                  </button>
                  <button
                    onClick={handleExport}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Export
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
        <div className="overflow-x-auto overflow-visible">
          <table className="w-full">
            <thead className="bg-[#F4F8FB] dark:bg-gray-700">
              <tr>
                <SortableHeader field="id">Sr. No.</SortableHeader>
                <SortableHeader field="name">Circle Name</SortableHeader>
                <SortableHeader field="code">Circle Code</SortableHeader>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {isLoadingCircles ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                  >
                    Loading circles...
                  </td>
                </tr>
              ) : circleError ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-center text-red-500 dark:text-red-400"
                  >
                    Error: {circleError}
                  </td>
                </tr>
              ) : currentCircles.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                  >
                    No circles available.
                  </td>
                </tr>
              ) : (
                currentCircles.map((circle, index) => (
                  <tr
                    key={circle.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {circle.name}
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {circle.code}
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                      <div className="relative action-menu">
                        <button
                          onClick={() => toggleActionMenu(circle.id)}
                          className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                          disabled={isProcessing}
                        >
                          <img
                            src="/public/images/icon/hover-click.svg"
                            alt="Click Icon"
                            className="w-5 h-5"
                          />
                        </button>

                        {actionMenuOpen === circle.id && (
                          <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                            <div className="py-1 flex flex-col">
                              <button
                                onClick={() =>
                                  handleCircleAction("View", circle.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                View
                              </button>
                              <button
                                onClick={() =>
                                  handleCircleAction("Edit", circle.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                Edit
                              </button>
                              <button
                                onClick={() =>
                                  handleCircleAction("Delete", circle.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {sortedCircles.length > 0 && (
          <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
            {/* Mobile pagination */}
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>

            {/* Desktop pagination */}
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div className="flex items-center space-x-4">
                {/* Showing results */}
                <p className="text-sm text-[#5C5C5C] font-light">
                  Showing{" "}
                  <span className="font-light">
                    {startIndex + 1} - {endIndex}
                  </span>{" "}
                  of <span className="font-light">{totalEntries}</span> Entries
                </p>

                {/* Entries per page */}
                <div className="flex items-center space-x-2">
                  <label
                    htmlFor="entriesPerPage"
                    className="text-sm text-[#5C5C5C] dark:text-[#5C5C5C] font-light"
                  >
                    Entries per page:
                  </label>
                  <select
                    id="entriesPerPage"
                    className="border text-[#5C5C5C] dark:text-[#5C5C5C] font-light rounded p-1 text-sm bg-white focus:outline-none appearnce=none"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C5C5C] font-light dark:text-[#5C5C5C]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              {/* Pagination buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm text-[] dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <p className="text-black font-light text-sm">1 of 1</p>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Side Form */}
      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${isSideFormOpen ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <div
          className={`fixed inset-0 bg-black transition-opacity duration-300 ${isSideFormOpen ? "bg-opacity-50" : "bg-opacity-0"}`}
          onClick={closeSideForm}
        ></div>

        <div
          className={`fixed right-0 top-14 bottom-0 w-[580px] h-[calc(100vh-3.5rem)] bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out ${
            isSideFormOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-3 py-2 border-b border-[#e3e3e3] dark:border-[#e3e3e3] bg-white dark:bg-gray-800">
              <div className="text-md font-medium text-[#1763D0] dark:text-[#1753d0]">
                {getFormTitle()}
              </div>
              <button
                onClick={closeSideForm}
                className="p-0.5 text-[#A7A7A7]  text-sm border border-[#e3e3e3]   hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-1 px-3 py-1 overflow-y-auto">
              {formMode === "view" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Name
                    </label>
                    <div className="w-full px-2 py-2 font-normal border text-black border-[#e3e3e3] dark:border-[#e3e3e3]  bg-gray-50 dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedCircle?.name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Code
                    </label>
                    <div className="w-full px-2 py-2 font-normal border text-black border-[#e3e3e3] dark:border-[#e3e3e3]  bg-gray-50 dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedCircle?.code || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Status
                    </label>
                    <div className="w-full py-1">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-thin ${
                          selectedCircle?.is_active === 1
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }`}
                      >
                        {selectedCircle?.is_active === 1
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  id="circleForm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);

                    if (formMode === "create") {
                      handleCreateCircle({
                        name: formData.get("name") as string,
                        code: formData.get("code") as string,
                      });
                    } else if (formMode === "edit") {
                      handleUpdateCircle({
                        name: formData.get("name") as string,
                        code: formData.get("code") as string,
                        is_active: formData.get("is_active") === "1" ? 1 : 0,
                      });
                    }
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter Circle Name"
                      defaultValue={selectedCircle?.name || ""}
                      className="w-full font-normal px-2 py-2 border border-[#e3e3e3] dark:border-[#e3e3e3]  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Code
                    </label>
                    <input
                      type="text"
                      name="code"
                      placeholder="Enter Circle Code"
                      defaultValue={selectedCircle?.code || ""}
                      className="w-full font-normal px-2 py-2 border border-[#e3e3e3] dark:border-[#e3e3e3]  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                      required
                    />
                  </div>

                  {formMode === "edit" && (
                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Status
                      </label>
                      <select
                        name="is_active"
                        defaultValue={
                          selectedCircle?.is_active?.toString() || "1"
                        }
                        className="w-full font-normal px-2 py-2 border border-[#e3e3e3] dark:border-[#e3e3e3]  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                      >
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                      </select>
                    </div>
                  )}
                </form>
              )}
            </div>

            <div className="flex justify-end space-x-2 pl-1 pr-3 py-4  border-t border-[#e3e3e3] dark:border-[#e3e3e3] bg-[#f3f3f3] dark:bg-gray-800">
              {formMode !== "view" && (
                <button
                  type="submit"
                  form="clientForm"
                  className="px-4 py-1  text-xs font-medium text-white bg-[#1763D0] border border-transparent rounded-sm hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  disabled={isProcessing}
                >
                  {isProcessing
                    ? formMode === "create"
                      ? "Creating..."
                      : "Updating..."
                    : formMode === "create"
                      ? "SUBMIT"
                      : "UPDATE"}
                </button>
              )}
              <button
                type="button"
                onClick={closeSideForm}
                className="px-4 py-1   text-xs font-medium text-black bg-white dark:bg-gray-700 border border-[#e3e3e3] dark:border-[#e3e3e3] rounded-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                disabled={isProcessing}
              >
                {formMode === "view" ? "ClOSE" : "CANCEL"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen && selectedCircle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Are you sure you want to delete circle "{selectedCircle.name}"?
              This action cannot be undone.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => handleDeleteCircle(selectedCircle.id)}
                disabled={isProcessing}
                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md disabled:opacity-50"
              >
                {isProcessing ? "Deleting..." : "Delete"}
              </button>
              <button
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setSelectedCircle(null);
                }}
                className="flex-1 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Create New
            </h2>
            <div className="space-y-4">
              <Link
                href="/admin/client"
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
              >
                Create Client
              </Link>
              <Link
                href="/admin/project"
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
              >
                Create Project
              </Link>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  openSideForm("create");
                }}
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md text-center"
              >
                Create Circle
              </button>
            </div>
            <button
              onClick={toggleModal}
              className="mt-4 w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CircleList;
