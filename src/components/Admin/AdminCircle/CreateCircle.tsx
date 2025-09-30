"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCircle } from "@/hooks/useCircle";
import { QueryClient, useQueryClient } from "@tanstack/react-query";
import { setAccessToken } from "@/lib/api/httpClient";
// import { Session } from 'next-auth';
import Loader from "@/components/Loader/loader";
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
const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;

const ShimmerRow = () => (
  <tr>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/3"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
    </td>
  </tr>
);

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
  const [isSideFormLoading, setIsSideFormLoading] = useState(false);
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
  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    message: string;
    isError: boolean;
  }>({ isOpen: false, message: "", isError: false });
  // Form states
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");
  const [modalColumns, setModalColumns] = useState<SortField[] | null>(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";
  const AlertModal: React.FC<{
    isOpen: boolean;
    message: string;
    isError: boolean;
    onClose: () => void;
  }> = ({ isOpen, message, isError, onClose }) => {
    useEffect(() => {
      if (isOpen) {
        const timer = setTimeout(() => {
          onClose();
        }, 3000); // Auto-close after 3 seconds
        return () => clearTimeout(timer);
      }
    }, [isOpen, onClose]);

    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div
          className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md border border-[#e3e3e3]`}
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {isError ? "Error" : "Success"}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{message}</p>
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<string[]>([]);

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
      if (!session?.refreshToken)
        throw new Error("We couldn’t verify your session.");
      const response = await fetch(`${BASE_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      });

      if (!response.ok) throw new Error("We couldn’t verify your session.");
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
      if (!token) throw new Error("We couldn’t verify your session.");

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
        throw new Error(
          "We’re having trouble loading circle data. Please try again later."
        );
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  const handleRowClick = (circleId: number) => {
    handleViewCircle(circleId);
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

    if (mode === "create") {
      setFormName("");
      setFormCode("");
    } else if (circle) {
      setFormName(circle.name || "");
      setFormCode(circle.code || "");
    }
  };

  const closeSideForm = () => {
    setIsSideFormOpen(false);
    setSelectedCircle(null);
    setFormMode("create");
    setFormName("");
    setFormCode("");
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

  const handleCreateCircle = async () => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to create a circle.");
      return;
    }
    setIsProcessing(true);

    try {
      const circleData = {
        name: formName,
        code: formCode,
      };

      const response = await apiCall("/circle/create", {
        method: "POST",
        body: JSON.stringify(circleData),
      });

      if (response.success) {
        // refresh centralized circle data using the hook's refetch
        await refetch();
        closeSideForm();
        setAlertModal({
          isOpen: true,
          message: "Circle created successfully",
          isError: false,
        });
      } else {
        throw new Error(response.message || "Failed to create circle");
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Failed to create circle",
        isError: true,
      });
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
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/circle/${circleId}`);

      if (response.success && response.data) {
        openSideForm("view", response.data);
      } else {
        throw new Error(
          response.message ||
            "Unable to load cicle details. Please try again later."
        );
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message:
          "No circle found. Please check your connection or try again later.",
        isError: true,
      });
      console.error("View circle error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    }
  };

  const handleEditCircle = async (circleId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/circle/${circleId}`);

      if (response.success && response.data) {
        openSideForm("edit", response.data);
      } else {
        throw new Error(
          response.message ||
            "Unable to load circle details. Please try again later."
        );
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Unable to load circle details. Please try again later.",
        isError: true,
      });
      console.error("Edit circle error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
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
        await refetch();
        setDeleteConfirmOpen(false);
        setSelectedCircle(null);
        setAlertModal({
          isOpen: true,
          message: "Circle deleted successfully",
          isError: false,
        });
      } else {
        throw new Error(response.message || "Failed to delete circle");
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Failed to delete circle",
        isError: true,
      });
      console.error("Delete client error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateCircle = async () => {
    if (!selectedCircle || sessionStatus !== "authenticated") return;

    setIsProcessing(true);

    try {
      const circleData = {
        name: formName,
        code: formCode,
      };

      const response = await apiCall(`/circle/${selectedCircle.id}`, {
        method: "PUT",
        body: JSON.stringify(circleData),
      });

      if (response.success) {
        await refetch();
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
  const { data, isLoading, error, refetch } = useCircle();
  useEffect(() => {
    if (data?.success && data.data) {
      // API may return data as an array or as an object containing { circles: Circle[], total_records }
      const payload: any = data.data;
      const circleArray: Circle[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.circles)
          ? payload.circles
          : [];

      const total = Array.isArray(payload)
        ? payload.length
        : typeof payload?.total_records === "number"
          ? payload.total_records
          : circleArray.length;

      setCircles(circleArray);
      setFilteredCircles(circleArray);
      setSortedCircles(circleArray);
      setTotalEntries(total);
    } else if (error) {
      setCircleError(error.message);
      setCircles([]);
      setFilteredCircles([]);
      setSortedCircles([]);
    }
  }, [data, error]);

  // keep shared http client token current
  useEffect(() => {
    setAccessToken(session?.accessToken || null);
  }, [session?.accessToken]);
  // Fetch circles from API
  // const fetchCircles = async () => {
  //   if (sessionStatus !== "authenticated") {
  //     setCircleError("Unable to load circle details. Please login again");
  //     return;
  //   }
  //   setIsLoadingCircles(true);
  //   setCircleError(null);

  //   try {
  //     const response = await apiCall("/circle/all");

  //     if (response.success && response.data) {
  //       setCircles(response.data.circles || []);
  //       setFilteredCircles(response.data.circles || []);
  //       setSortedCircles(response.data.circles || []);
  //       setTotalEntries(response.data.total_records || 0);
  //     } else {
  //       throw new Error(response.message || "Unable to load circle details");
  //     }
  //   } catch (err) {
  //     setCircleError(
  //       err instanceof Error
  //         ? err.message
  //         : "We’re having trouble loading circle data. Please try again later."
  //     );
  //     setCircles([]);
  //     setFilteredCircles([]);
  //     setSortedCircles([]);
  //   } finally {
  //     setIsLoadingCircles(false);
  //   }
  // };

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      const doRefetch = async () => {
        try {
          await refetch();
        } catch (err) {
          console.error("Error refetching circles:", err);
          setCircleError(
            err instanceof Error ? err.message : "Failed to load circles."
          );
        }
      };

      // fire-and-forget the async refetch; void prevents unhandled promise lint warnings
      void doRefetch();
    } else if (sessionStatus === "unauthenticated") {
      setCircleError("Please log in to view circles.");
    }
  }, [sessionStatus, refetch]);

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
      className="px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        <div className="flex flex-col">
          <span className="font-normal text-[10px] ml-[1px] ">&#8597;</span>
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
  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLTableCellElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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
    render?: (circle: Circle, index?: number) => React.ReactNode;
  }[] = [
    {
      key: "id",
      label: "Sr. No.",
      render: (_, idx) => highlightMatch(String(startIndex + idx! + 1)),
    },
    {
      key: "name",
      label: "Circle Name",
      render: (circle) => highlightMatch(circle.name), // ✅ Use circle.name
    },
    {
      key: "code",
      label: "Circle Code",
      render: (circle) => highlightMatch(circle.code), // ✅ Use circle.code
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "id",
    "name",
    "code",
  ]);

  const [selectedEntries, setSelectedEntries] = useState(10);
  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsEntriesDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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
          <button
            onClick={() => openSideForm("create")}
            className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs"
          >
            <span>New</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>

          <div className="relative bg-[#fafafa] main-menu">
            <button
              onClick={toggleMenu}
              className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    onClick={handleImport}
                    className="w-full text-left px-4 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3.5 h-3.5 font-normal mt-1 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                          />
                        </svg>
                      </div>
                      <div>Import</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExport}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3.5 h-3.5 mt-1 text-blue-600 font-normal"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 8l-4-4m0 0L8 8m4-4v12"
                          />
                        </svg>
                      </div>
                      <div>Export</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
        <div className="overflow-x-auto overflow-visible">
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
                    <SortableHeader key={colKey} field={col?.key as SortField}>
                      {col?.label}
                    </SortableHeader>
                  );
                })}
                <th className="px-2 text-left text-sm font-medium text-gray-500 dark:text-[#e3e3e3] ">
                  Action
                </th>
                <th
                  ref={searchRef}
                  className="px-2 w-20 text-right text-xs font-medium text-gray-500 dark:text-gray-300 relative"
                >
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
              {isLoadingCircles ? (
                Array.from({ length: 15 }).map((_, index) => (
                  <ShimmerRow key={index} />
                ))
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
                    onClick={() => handleRowClick(circle.id)}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-[#e3e3e3] ${
                      circle.is_active === 0
                        ? "text-gray-400 dark:text-gray-500"
                        : "text-gray-900 dark:text-gray-100"
                    }`}
                  >
                    <td className="pl-2"></td>
                    {selectedColumns.map((colKey) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <td key={colKey} className="px-6 text-sm text-gray-600">
                          {col?.render
                            ? col.render(circle, index)
                            : (circle as any)[colKey]}
                        </td>
                      );
                    })}
                    <td
                      className="px-2 text-sm text-gray-600"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative action-menu">
                        <button
                          onClick={() => toggleActionMenu(circle.id)}
                          className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                          disabled={isProcessing}
                        >
                          <img
                            src="/images/icon/action-icon.svg"
                            alt="More actions"
                            className="w-4 h-4"
                          />
                        </button>

                        {actionMenuOpen === circle.id && (
                          <div
                            className="absolute w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50"
                            style={{ top: "100%" }}
                          >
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
                              {circle.is_active === 1 && (
                                <>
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
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-2"></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
                    {"(Drag to Reorder)"}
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

        {sortedCircles.length > 0 && (
          <div className="flex border-t border-[#e3e3e3] flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:text-white text-xs gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-light text-xs">
                Showing {startIndex + 1}-{endIndex} of {sortedCircles.length}{" "}
                entries
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3">
                  Entries per page:
                </span>

                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() =>
                      setIsEntriesDropdownOpen(!isEntriesDropdownOpen)
                    }
                    className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-[#5C5C5C] font-light text-xs hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <span>{itemsPerPage}</span>
                    <svg
                      className={`w-3.5 h-3.5 font-thin text-[#5C5C5C] transform transition-transform ${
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
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>
              <p className="px-2 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light">
                {currentPage} of {totalPages} Pages
              </p>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {isProcessing && !isSideFormOpen && <LoadingOverlay />}

      {/* Side Form */}
      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${
          isSideFormOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black transition-opacity duration-300 ${
            isSideFormOpen ? "bg-opacity-50" : "bg-opacity-0"
          }`}
          onClick={closeSideForm}
        ></div>
        <div
          className={`fixed right-0 top-14 bottom-0 h-[calc(100vh-3.5rem)] w-full sm:w-[400px] md:w-[480px] max-w-[90vw] bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out ${
            isSideFormOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#e3e3e3] dark:border-[#e5e5e5] bg-white dark:bg-gray-800">
              <div className="text-md font-medium text-[#1763D0] dark:text-[#1753d0]">
                {getFormTitle()}
              </div>
              <button
                onClick={closeSideForm}
                className="p-1 text-sm text-[#A7A7A7] border border-[#e3e3e3] hover:text-[#a8a8a8] dark:hover:text-gray-300 rounded-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <svg
                  className="w-4 h-4"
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
              {isSideFormLoading ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : formMode === "view" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Name
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5] dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedCircle?.name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Code
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5] dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedCircle?.code || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Status
                    </label>
                    <div className="w-full py-1">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-normal ${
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
                  <div></div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Circle Name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle Code
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Circle Code"
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                      required
                    />
                  </div>

                  {formMode === "edit" && (
                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Status
                      </label>
                      <div className="w-full py-1">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-normal ${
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
                  )}
                </div>
              )}
              <div>
                <div className="text-[#071C50] font-semibold text-base mb-5 mt-8">
                  Publish By
                </div>
                <div className="flex justify-between items-center ">
                  <div className="  text-black font-normal text-medium ">
                    User
                  </div>
                  <div className="text-black flex font-normal text-medium gap-3">
                    <div>karanveer@atvantiq.com</div>
                    <div>|</div>
                    <div>Admin</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-1 px-3 py-3 border-t border-[#e3e3e3] dark:border-[#e5ee55] bg-[#f3f3f3] dark:bg-gray-800">
              {formMode !== "view" && (
                <button
                  type="button"
                  onClick={
                    formMode === "create"
                      ? handleCreateCircle
                      : handleUpdateCircle
                  }
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                disabled={isProcessing}
              >
                {formMode === "view" ? "CLOSE" : "CANCEL"}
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
      <AlertModal
        isOpen={alertModal.isOpen}
        message={alertModal.message}
        isError={alertModal.isError}
        onClose={() =>
          setAlertModal({ isOpen: false, message: "", isError: false })
        }
      />
    </div>
  );
};

export default CircleList;
