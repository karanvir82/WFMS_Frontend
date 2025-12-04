"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCircle,
  useCreateCircle,
  useDeleteCircle,
  useEditCircle,
  useUpdateCircle,
  useViewCircle,
} from "@/hooks/useCircle";
import Pagination from "../../TableComponent/pagination";
import Loader from "@/components/Loader/loader";
import { useAuthSession } from "@/hooks/useAuthSession";
import { usePermissions, PermissionAction } from "@/hooks/usePermissions";
import {
  approve,
  Circle,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { circleHref, circleLabel } from "@/utils/breadCrumbsConstant";
import { toast } from "sonner";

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

const CircleList: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();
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
  const [pageSize, setPageSize] = useState(10);

  const [circleError, setCircleError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  // Form states
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");
  const [modalColumns, setModalColumns] = useState<SortField[] | null>(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const userEmail = (userInfo as any)?.email || "-";
  const userRole = (userInfo as any)?.role || "-";
  const { hasPermission, getFeaturePermissions } = usePermissions();

  const canView = hasPermission(Circle, view);
  const canCreate = hasPermission(Circle, create);
  const canEdit = hasPermission(Circle, edit);
  const canDelete = hasPermission(Circle, Delete);
  const canApprove = hasPermission(Circle, approve);
  const hasFullAccess = hasPermission(Circle, full_access);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<string[]>([]);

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

    // Permission checks for different modes
    if (mode === create && !canCreate) {
      setCircleError("You don't have permission to create circles.");
      return;
    }

    if (mode === edit && !canEdit) {
      setCircleError("You don't have permission to edit circles.");
      return;
    }

    if (mode === view && !canView) {
      setCircleError("You don't have permission to view circle details.");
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
  const resetSorting = () => {
    setSortField(null); // Reset to no sorting
    setSortDirection("asc");
    setCurrentPage(1); // Go back to first page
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

  const handleImport = () => {
    console.log("Import clicked");
    setIsMenuOpen(false);
  };

  const toggleActionMenu = (circleId: number) => {
    setActionMenuOpen(actionMenuOpen === circleId ? null : circleId);
  };

  const handleExport = () => {
    console.log("Export clicked");
    setIsMenuOpen(false);
  };

  const { mutateAsync: createCircleAsync, isPending } = useCreateCircle(
    closeSideForm,
    resetSorting
  );

  const handleCreateCircle = async () => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to create a circle.");
      return;
    }

    if (!canCreate) {
      setCircleError("You don't have permission to create circles.");
      return;
    }

    const circleData = {
      name: formName,
      code: formCode,
    };

    try {
      await createCircleAsync(circleData);
    } catch (error) {
      console.error("Error creating circle:", error);
    }
  };
  const handleCircleAction = async (action: string, circleId: number) => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to perform this action.");
      return;
    }
    setActionMenuOpen(null);

    if (action === "View" && !canView) {
      setCircleError("You don't have permission to view circle details.");
      return;
    }

    if (action === "Edit" && !canEdit) {
      setCircleError("You don't have permission to edit circles.");
      return;
    }

    if (action === "Delete" && !canDelete) {
      setCircleError("You don't have permission to delete circles.");
      return;
    }

    if (action === "View") {
      await handleViewCircle(circleId);
    } else if (action === "Edit") {
      await handleEditCircle(circleId);
    } else if (action === "Delete") {
      setSelectedCircle(circles.find((c) => c.id === circleId) || null);
      setDeleteConfirmOpen(true);
    }
  };

  const viewCircle = useViewCircle({
    setIsSideFormLoading,
    setIsProcessing,
    openSideForm,
  });

  const editCircle = useEditCircle({
    setIsSideFormLoading,
    setIsProcessing,
    openSideForm,
  });

  const handleViewCircle = (circleId: number) => viewCircle.mutate(circleId);
  const handleEditCircle = (circleId: number) => editCircle.mutate(circleId);

  const { mutate: deleteCircleMutation, isPending: isDeleting } =
    useDeleteCircle({
      setDeleteConfirmOpen,
      setSelectedCircle,
    });

  const updateCircleMutation = useUpdateCircle({
    closeSideForm,
  });

  const handleDeleteCircle = (circleId: number) => {
    if (sessionStatus !== "authenticated") {
      setCircleError("Please log in to delete a circle.");
      return;
    }

    if (!canDelete) {
      setCircleError("You don't have permission to delete circles.");
      return;
    }

    deleteCircleMutation(circleId);
  };

  const handleUpdateCircle = () => {
    if (!selectedCircle || sessionStatus !== "authenticated") return;

    if (!canEdit) {
      setCircleError("You don't have permission to edit circles.");
      return;
    }

    setIsProcessing(true);

    const payload = {
      name: formName || selectedCircle.name,
      code: formCode || selectedCircle.code,
    };

    updateCircleMutation.mutate(
      { circleId: selectedCircle.id, payload },
      {
        onSettled: () => setIsProcessing(false),
      }
    );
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
  const { data, isLoading, isFetching, error } = useCircle(
    {
      page: currentPage,
      limit: pageSize,
      is_all: false, // or true if you want all circles
      enabled: sessionStatus === "authenticated" && canView,
    },
    {
      onError: (err) =>
        toast.error(
          `Error fetching circles: ${err.message || "Unknown error"}`
        ),
      onSuccess: (res) => console.log("Fetched circles:", res),
    }
  );

  const circles: Circle[] = useMemo(() => {
    if (data?.success && data.data) {
      const payload = data.data;
      return Array.isArray(payload)
        ? payload
        : Array.isArray(payload.circles)
          ? payload.circles
          : [];
    }
    return [];
  }, [data]);
  const filteredCircles = useMemo(() => {
    return circles.filter((circle) => {
      if (filterStatus === "active") return circle.is_active === 1;
      if (filterStatus === "inactive") return circle.is_active === 0;
      return true;
    });
  }, [circles, filterStatus]);

  const sortedCircles = useMemo(() => {
    if (!sortField) return filteredCircles;

    const sorted = [...filteredCircles];
    const dir = sortDirection === "asc" ? 1 : -1;

    sorted.sort((a, b) => {
      const aVal = a[sortField as keyof Circle];
      const bVal = b[sortField as keyof Circle];

      if (typeof aVal === "string" && typeof bVal === "string") {
        return aVal.localeCompare(bVal) * dir;
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * dir;
      }

      return String(aVal).localeCompare(String(bVal)) * dir;
    });

    return sorted;
  }, [filteredCircles, sortField, sortDirection]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setIsEntriesDropdownOpen(false);
      }

      if (searchRef.current && !searchRef.current.contains(target)) {
        setIsSearchOpen(false);
      }

      if (isMenuOpen && !(target as Element).closest(".main-menu")) {
        setIsMenuOpen(false);
      }

      if (
        isStatusDropdownOpen &&
        !(target as Element).closest(".status-dropdown")
      ) {
        setIsStatusDropdownOpen(false);
      }

      if (actionMenuOpen && !(target as Element).closest(".action-menu")) {
        setActionMenuOpen(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen, isStatusDropdownOpen, actionMenuOpen]);

  const pageFromServer = data?.data?.page ?? currentPage;
  const pageSizeFromServer = data?.data?.page_size ?? pageSize;
  const totalEntries = data?.data?.total_count ?? 0; // Use 0 as fallback
  const startIndex = (pageFromServer - 1) * pageSizeFromServer;
  const endIndex = Math.min(startIndex + pageSizeFromServer, totalEntries);

  // Apply client-side filtering/sorting/search on the server-provided page
  const displayedCircles = sortedCircles;

  // Make sure totalPages uses total_count
  const totalPagesServer =
    data?.data?.total_pages ??
    Math.max(1, Math.ceil(totalEntries / pageSizeFromServer));

  const SortableHeader: React.FC<{
    field: SortField;
    children: React.ReactNode;
  }> = ({ field, children }) => (
    <th
      className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] dark:text-[#e3e3e3] "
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

  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus !== "authenticated") {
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
      render: (circle) => highlightMatch(circle.name),
    },
    {
      key: "code",
      label: "Circle Code",
      render: (circle) => highlightMatch(circle.code),
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "id",
    "name",
    "code",
  ]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 pb-1.5">
      <div className="flex justify-between items-center mb-1 mt-[-10px] ">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleStatusDropdown}
              className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>Circle List</span>
              <svg
                className="w-5 h-5 text-black"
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
          <Breadcrumbs items={[{ label: circleLabel, href: circleHref }]} />
          {canCreate && (
            <button
              onClick={() => openSideForm("create")}
              className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm"
            >
              <span>New</span>
              <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                +
              </span>
            </button>
          )}

          {/* <div className="relative bg-[#fafafa] main-menu">
            <button
              onClick={toggleMenu}
              className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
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
          </div> */}
        </div>
      </div>
      <div className="border border-[#f1f1f1] ">
        <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-1">
          <thead className="bg-[#Eaeaea]/60">
            <tr>
              {/* First column: Customize button */}
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                <button onClick={() => setShowColumnModal(true)}>
                  <img
                    src="/images/icon/customize-icon.svg"
                    alt="customize-icon"
                    className="w-3.5 h-3.5 mx-auto"
                  />
                </button>
              </th>

              {/* Dynamic column headers */}
              {selectedColumns.map((colKey) => {
                const col = allColumns.find((c) => c.key === colKey);
                return (
                  <SortableHeader key={colKey} field={col?.key as SortField}>
                    {col?.label}
                  </SortableHeader>
                );
              })}

              {/* Action column header */}
              <th className="px-2 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D]">
                Action
              </th>

              {/* Search column header */}
              <th className="px-2 w-20 text-left text-sm 2xl:text-base font-normal text-[#2D2D2D] relative">
                <div className="flex items-center gap-1">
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
                    <>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search..."
                        className="ml-1 px-2 py-0.5 text-sm border border-[#e3e3e3] rounded focus:outline-none"
                      />
                    </>
                  )}
                </div>
              </th>
            </tr>
          </thead>

          <tbody>
            {!canView && !hasFullAccess ? (
              <tr>
                <td
                  colSpan={selectedColumns.length + 3}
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
                      You don't have permission to view circles data
                    </p>
                    <p className="text-sm text-[#5C5C5C] mt-1">
                      Contact your administrator for access
                    </p>
                  </div>
                </td>
              </tr>
            ) : isLoading ? (
              Array.from({ length: 15 }).map((_, index) => (
                <ShimmerRow key={index} />
              ))
            ) : circleError ? (
              <tr>
                <td
                  colSpan={selectedColumns.length + 3}
                  className="px-2 py-4 text-center text-red-500"
                >
                  Error: {circleError}
                </td>
              </tr>
            ) : displayedCircles.length === 0 ? (
              <tr>
                <td
                  colSpan={selectedColumns.length + 3}
                  className="px-4 py-8 text-center text-[#5c5c5c]"
                >
                  No circles found. Please refresh or try again later.
                </td>
              </tr>
            ) : (
              displayedCircles.map((circle, index) => (
                <tr
                  key={circle.id}
                  className={`border-b border-[#f1f1f1] hover:bg-gray-50 cursor-pointer `}
                  onClick={() => canView && handleRowClick(circle.id)}
                >
                  <td className="pl-2"></td>
                  {selectedColumns.map((colKey) => {
                    const col = allColumns.find((c) => c.key === colKey);
                    return (
                      <td
                        key={colKey}
                        className={`px-2 text-sm 2xl:text-base font-normal text-[#5C5C5C] ${
                          circle.is_active === 0
                            ? "text-[#5C5C5C] opacity-40"
                            : "text-[#5C5C5C]"
                        }`}
                      >
                        {col?.render
                          ? col.render(circle, index)
                          : (circle as any)[colKey]}
                      </td>
                    );
                  })}
                  <td
                    className="px-2 text-sm 2xl:text-base text-[#5C5C5C] font-normal"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Only show action menu if user has any permissions */}
                    {(canView || canEdit || canDelete) && (
                      <div className="relative action-menu">
                        <button
                          onClick={() => toggleActionMenu(circle.id)}
                          className="p-1 text-[#5C5C5C] bg-[#F4F8FB] hover:text-gray-600 border border-gray-300 rounded hover:bg-gray-100 relative"
                          disabled={isProcessing}
                        >
                          {isProcessing && actionMenuOpen === circle.id ? (
                            <div className="px-2 animate-spin rounded-full border-t-1 border-b-1 border-[#f1f1f1]"></div>
                          ) : (
                            <img
                              src="/images/icon/action-icon.svg"
                              alt="More actions"
                              className={`w-4 h-4 ${
                                circle.is_active === 0
                                  ? "text-[#5C5C5C] opacity-40"
                                  : "text-[#5C5C5C]"
                              } `}
                            />
                          )}
                        </button>

                        {actionMenuOpen === circle.id && (
                          <div
                            className="absolute w-32 py-1 bg-white rounded-md shadow-lg border text-[#5C5C5C] z-50"
                            style={{ top: "100%" }}
                          >
                            <div className="flex flex-col">
                              {/* Conditionally show View action */}
                              {canView && (
                                <button
                                  onClick={() =>
                                    handleCircleAction("View", circle.id)
                                  }
                                  className="w-full text-left px-4 py-1 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                                  disabled={isProcessing}
                                >
                                  View
                                </button>
                              )}

                              {circle.is_active === 1 && (
                                <>
                                  {/* Conditionally show Edit action */}
                                  {canEdit && (
                                    <button
                                      onClick={() =>
                                        handleCircleAction("Edit", circle.id)
                                      }
                                      className="w-full text-left px-4 py-1 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                                      disabled={isProcessing}
                                    >
                                      Edit
                                    </button>
                                  )}
                                  {/* Conditionally show Delete action */}
                                  {canDelete && (
                                    <button
                                      onClick={() =>
                                        handleCircleAction("Delete", circle.id)
                                      }
                                      className="w-full text-left px-4 py-1 text-xs 2xl:text-sm text-red-600 hover:bg-gray-100"
                                      disabled={isProcessing}
                                    >
                                      Delete
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-2"></td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Column Customization Modal */}
        {showColumnModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4 flex flex-col">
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

                  <div className="space-y-1 max-h-64 overflow-y-auto p-2">
                    {allColumns.map((col) => (
                      <label
                        key={col.key}
                        className="flex items-center space-x-2 text-[14px] text-black font-normal"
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
                  <div className="text-[10px] text-black font-light mb-1.5 mt-[-6px]">
                    Drag to Reorder
                  </div>
                  <div className="space-y-1 max-h-64 overflow-y-auto">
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
                  className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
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

        {displayedCircles.length > 0 && canView && (
          <Pagination
            currentPage={pageFromServer}
            totalCount={totalEntries} // This should be 17, not 10
            pageSize={pageSizeFromServer}
            totalPages={totalPagesServer}
            isLoading={isFetching}
            onPageChange={(p) => {
              const newPage = Math.max(1, Math.min(totalPagesServer, p));
              setCurrentPage(newPage);
            }}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setCurrentPage(1);
            }}
          />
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
              <div className="pb-3">
                <div className="text-[#071C50] font-semibold text-base mb-5 mt-8">
                  Publish By
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-black font-normal text-medium">User</div>
                  <div className="text-black flex font-normal text-medium gap-3">
                    <div>{userEmail}</div>
                    <div>|</div>
                    <div>{userRole}</div>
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
                  disabled={
                    isProcessing || !formName.trim() || !formCode.trim()
                  }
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
    </div>
  );
};

export default CircleList;
