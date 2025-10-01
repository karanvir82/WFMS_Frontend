"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Loader from "@/components/Loader/loader";
import { useRole } from "@/hooks/useRole";

const RolesTable = () => {
  const { data: session, status: sessionStatus } = useSession();
  const [roles, setRoles] = useState([]);
  const [Loading, setIsLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isViewModalAnimating, setIsViewModalAnimating] = useState(false);
  const [viewRolePermissions, setViewRolePermissions] = useState<any>({});
  const [viewRoleName, setViewRoleName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // New state for page size dropdown
  const [showPageSizeDropdown, setShowPageSizeDropdown] = useState(false);

  const router = useRouter();
  const BASE_URL = "http://69.62.85.16:8000/";
  const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;

  // Refs for click-outside functionality
  const viewModalRef = useRef<HTMLDivElement>(null);
  const confirmModalRef = useRef<HTMLDivElement>(null);
  const successModalRef = useRef<HTMLDivElement>(null);
  const pageSizeDropdownRef = useRef<HTMLDivElement>(null);

  // Shimmer Loading Component
  const ShimmerRow = () => (
    <tr className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 animate-pulse">
      <td className="px-2 py-2 flex items-center gap-2">
        <div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-1"></div>
        </div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
      </td>
      <td className="px-2 py-2 ">
        <div className="h-4  bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div>
      </td>
    </tr>
  );

  // Click outside functionality
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close view modal when clicking outside
      if (
        viewModalRef.current &&
        !viewModalRef.current.contains(target) &&
        showViewModal
      ) {
        closeViewModal();
      }

      // Close confirm modal when clicking outside
      if (
        confirmModalRef.current &&
        !confirmModalRef.current.contains(target) &&
        showConfirmModal
      ) {
        closeConfirmModal();
      }

      // Close success modal when clicking outside
      if (
        successModalRef.current &&
        !successModalRef.current.contains(target) &&
        showModal
      ) {
        closeModal();
      }

      // Close page size dropdown
      if (
        pageSizeDropdownRef.current &&
        !pageSizeDropdownRef.current.contains(target)
      ) {
        setShowPageSizeDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showViewModal, showConfirmModal, showModal]);

  // Handle Escape key to close modals
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showViewModal) {
          closeViewModal();
        }
        if (showConfirmModal) {
          closeConfirmModal();
        }
        if (showModal) {
          closeModal();
        }
        setShowPageSizeDropdown(false);
      }
    };

    document.addEventListener("keydown", handleEscapeKey);
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [showViewModal, showConfirmModal, showModal]);

  // Handle view modal animation
  useEffect(() => {
    if (showViewModal) {
      // Small delay to ensure DOM is ready for animation
      setTimeout(() => {
        setIsViewModalAnimating(true);
      }, 10);
    }
  }, [showViewModal]);

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
    setShowPageSizeDropdown(false);
  };

  // Fetch with NextAuth token
  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    if (sessionStatus === "loading" || !session) {
      throw new Error("Authentication required");
    }

    const token = session.accessToken;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      setModalMessage("Session expired. Please log in again.");
      setIsSuccess(false);
      setShowModal(true);
      setTimeout(() => router.push("/"), 2000);
      throw new Error("Unauthorized");
    }

    return response;
  };
  const { data, error, isLoading, isFetching } = useRole(
    currentPage,
    pageSize,
    1
  );

  useEffect(() => {
    if (data?.success && data.data) {
      const payload: any = data.data;

      // roles array
      const rolesArray = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.roles)
          ? payload.roles
          : [];

      // total count
      const total = Array.isArray(payload)
        ? payload.length
        : typeof payload?.total_records === "number"
          ? payload.total_records
          : rolesArray.length;

      // filter active roles (if you want to enforce it client-side too)
      const activeRoles = rolesArray.filter(
        (role: any) => role.is_active === 1
      );

      setRoles(activeRoles);
      setTotalPages(payload?.total_pages || 1);
      setTotalCount(total);
    } else if (error) {
      setModalMessage(error.message || "Roles API is not responding");
      setRoles([]);
    }
  }, [data, error]);

  // const fetchRoles = async (page: number = 1, isInitialLoad = false) => {
  //   if (sessionStatus === "loading" || !session) return;

  //   try {
  //     if (isInitialLoad) {
  //       setIsLoading(true);
  //     } else {
  //       setIsTableLoading(true);
  //     }

  //     const response = await fetchWithAuth(
  //       `${BASE_URL}roles/get-roles?page=${page}&page_size=${pageSize}&is_active=1`
  //     );

  //     if (!response.ok) throw new Error("Failed to fetch");
  //     const data = await response.json();
  //     const activeRoles = data.data.roles.filter(
  //       (role: any) => role.is_active === 1
  //     );
  //     setRoles(activeRoles);
  //     setTotalPages(data.data.total_pages || 1);
  //     setTotalCount(data.data.total_records || 0);
  //   } catch (error) {
  //     console.error("Error fetching roles:", error);
  //     setModalMessage("Failed to fetch roles.");
  //     setIsSuccess(false);
  //     setShowModal(true);
  //   } finally {
  //     if (isInitialLoad) {
  //       setIsLoading(false);
  //     } else {
  //       setIsTableLoading(false);
  //     }
  //   }
  // };

  const fetchRolePermissions = async (roleId: number, roleName: string) => {
    if (sessionStatus === "loading" || !session) return;

    try {
      const response = await fetchWithAuth(
        `${BASE_URL}roles/get-role/${roleId}`
      );

      if (!response.ok) throw new Error("Failed to fetch role permissions");
      const data = await response.json();

      const groupedPermissions = data.data.features.reduce(
        (acc: any, feature: any) => {
          const featureName = feature.feature_name;
          const accessLevels = feature.access_levels.map(
            (access: any) => access.access
          );
          acc[featureName] = accessLevels;
          return acc;
        },
        {}
      );

      setViewRolePermissions(groupedPermissions);
      setViewRoleName(roleName);
      setShowViewModal(true);
      setIsViewModalAnimating(false); // Start with false for slide-in effect
    } catch (error) {
      console.error("Error fetching role permissions:", error);
      setModalMessage("Failed to fetch role permissions.");
      setIsSuccess(false);
      setShowModal(true);
    }
  };

  // Sync local loading states with the hook's loading/fetching state
  useEffect(() => {
    // Initial page load
    if (isLoading) {
      setIsLoading(true);
      setIsTableLoading(false);
    } else {
      setIsLoading(false);
    }

    // When paginating, show table-level loading indicator
    if (isFetching && !isLoading) {
      setIsTableLoading(true);
    } else {
      setIsTableLoading(false);
    }
  }, [isLoading, isFetching]);

  const handleDelete = async () => {
    if (!roleToDelete || sessionStatus === "loading" || !session) return;
    setIsDeleting(true);
    try {
      const response = await fetchWithAuth(`${BASE_URL}roles/delete-roles`, {
        method: "DELETE",
        body: JSON.stringify({ role_id: [roleToDelete] }),
      });
      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(responseData.message || "Failed to delete role");
      }
      setRoles((prevRoles) =>
        prevRoles.filter((role: any) => role.id !== roleToDelete)
      );
      setModalMessage(responseData.message || "Role deleted successfully!");
      setIsSuccess(true);
      setShowModal(true);
      // Refresh the roles list after deletion by reloading the current route
      // this triggers the `useRole` hook to refetch its data
      if (router && typeof router.refresh === "function") {
        router.refresh();
      }
    } catch (error) {
      console.error("Deletion error:", error);
      setModalMessage("Failed to delete role.");
      setIsSuccess(false);
      setShowModal(true);
    } finally {
      setIsDeleting(false);
      setShowConfirmModal(false);
      setRoleToDelete(null);
    }
  };

  const openConfirmModal = (roleId: number) => {
    setRoleToDelete(roleId);
    setShowConfirmModal(true);
  };

  const closeConfirmModal = () => {
    setShowConfirmModal(false);
    setRoleToDelete(null);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const closeViewModal = () => {
    setIsViewModalAnimating(false);
    // Delay removing the modal to allow animation to complete
    setTimeout(() => {
      setShowViewModal(false);
      setViewRolePermissions({});
      setViewRoleName("");
    }, 300);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && !isTableLoading) {
      setCurrentPage(newPage);
    }
  };

  // Loading state for session
  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading session...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated state
  if (sessionStatus === "unauthenticated") {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Authentication Required
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Please log in to access this page.
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (Loading) {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
        <div className="w-full px-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse mb-4 sm:mb-0"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
          </div>

          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg ">
            <div className="overflow-x-auto">
              <table className="table-auto min-w-full text-xs text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-[#f4f8fb] dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Role Name</th>
                    <th className="px-4 py-3 hidden sm:table-cell">
                      Description
                    </th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 8 }).map((_, index) => (
                    <ShimmerRow key={`initial-shimmer-${index}`} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
      <div className="w-full ">
        {/* Success/Error Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div
              ref={successModalRef}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full"
            >
              <h3
                className={`text-lg font-semibold ${
                  isSuccess ? "text-green-600" : "text-red-600"
                } dark:${isSuccess ? "text-green-400" : "text-red-400"}`}
              >
                {isSuccess ? "Success" : "Error"}
              </h3>
              <p className="mt-2 text-gray-700 dark:text-gray-300">
                {modalMessage}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div
              ref={confirmModalRef}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Confirm Deletion
              </h3>
              <p className="mt-2 text-gray-700 dark:text-gray-300">
                Are you sure you want to delete this role? This action cannot be
                undone.
              </p>
              <div className="mt-4 flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2">
                <button
                  onClick={closeConfirmModal}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 flex items-center justify-center min-w-[100px]"
                  disabled={isDeleting}
                >
                  {isDeleting ? <Loader isLoading={true} /> : "Delete Role"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced View Modal with Slide Animation */}
        {showViewModal && (
          <>
            {/* Backdrop */}
            <div
              className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
                isViewModalAnimating ? "opacity-30" : "opacity-0"
              }`}
            />
            {/* Modal */}
            <div
              ref={viewModalRef}
              className={`fixed top-0 right-0 h-full bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto z-50 transform transition-all duration-300 ease-in-out ${
                isViewModalAnimating
                  ? "translate-x-0 opacity-100"
                  : "translate-x-full opacity-0"
              }`}
              style={{ width: "100%", maxWidth: "600px" }}
            >
              <div className="py-6 h-full">
                <div className="flex">
                  <div className="w-full">
                    <div className="flex items-center justify-between px-6 pt-8">
                      <div className="flex items-center gap-4">
                        <div className="items-start justify-items-start">
                          <h3 className="text-md font-semibold text-gray-900 dark:text-white">
                            Permissions for {viewRoleName}
                          </h3>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Role access levels and permissions
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={closeViewModal}
                          className="text-xl text-gray-500 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                          aria-label="Close modal"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                    <div className="text-sm border-b border-[#e3e3e3] mt-4 px-6 relative after:content-[''] after:absolute after:bottom-[-1px] after:left-[6.3%] after:-translate-x-1/2 after:w-[80px] after:h-[2px] after:bg-blue-500 after:rounded-[2px]">
                      Permission Details
                    </div>
                    <div className="px-6 py-4 space-y-6 text-xs mt-8">
                      {Object.entries(viewRolePermissions).length > 0 ? (
                        Object.entries(viewRolePermissions).map(
                          ([featureName, accessLevels], index) => {
                            const levels = accessLevels as string[];
                            return (
                              <div
                                key={index}
                                className="border border-[#e3e3e3] rounded-md shadow-sm overflow-hidden"
                              >
                                <div className="bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">
                                  {featureName}
                                </div>
                                <div className="p-4 bg-white">
                                  <div className="overflow-x-auto">
                                    <table className="w-full border-collapse">
                                      <thead>
                                        <tr className="bg-gray-50 dark:bg-gray-700">
                                          {[
                                            "Edit",
                                            "View",
                                            "Create",
                                            "Delete",
                                            "Approve",
                                          ].map((access) => (
                                            <th
                                              key={access}
                                              className="border border-[#e3e3e3] dark:border-[#e5e5e5] px-3 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-300"
                                            >
                                              {access}
                                            </th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody>
                                        <tr className="bg-white dark:bg-gray-800">
                                          {[
                                            "Edit",
                                            "View",
                                            "Create",
                                            "Delete",
                                            "Approve",
                                          ].map((access) => (
                                            <td
                                              key={access}
                                              className="border border-[#e3e3e3] dark:border-[#e5e5e5] px-3 py-2 text-center"
                                            >
                                              {levels.includes(access) ||
                                              levels.includes("Full Access") ? (
                                                <span className="inline-flex items-center justify-center w-5 h-5 bg-green-100 dark:bg-green-900 rounded-full">
                                                  <svg
                                                    className="w-3 h-3 text-green-600 dark:text-green-400"
                                                    fill="currentColor"
                                                    viewBox="0 0 20 20"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                      clipRule="evenodd"
                                                    />
                                                  </svg>
                                                </span>
                                              ) : (
                                                <span className="inline-flex items-center justify-center w-5 h-5 bg-red-100 dark:bg-red-900 rounded-full">
                                                  <svg
                                                    className="w-3 h-3 text-red-600 dark:text-red-400"
                                                    fill="currentColor"
                                                    viewBox="0 0 20 20"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                                      clipRule="evenodd"
                                                    />
                                                  </svg>
                                                </span>
                                              )}
                                            </td>
                                          ))}
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                        )
                      ) : (
                        <div className="text-center py-8">
                          <svg
                            className="mx-auto h-12 w-12 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <p className="mt-2 text-gray-600 dark:text-gray-300">
                            No permissions found for this role.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Header Section */}
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          <div className="flex items-center space-x-2">
            <div className="relative status-dropdown">
              <button className="flex items-center space-x-2 text-xl font-medium text-black dark:textgray-100 hover:text-black dark:hover:text-black">
                <span>Roles</span>
                {/* <svg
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
                </svg> */}
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button
              className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs"
              onClick={() => {
                sessionStorage.setItem("roles_should_refresh", "true");
                router.push("/admin/createroles");
              }}
            >
              New Role
              <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                +
              </span>
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible grid grid-cols-1">
          <div className="overflow-x-auto overflow-visible">
            <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
              <thead className="bg-[#F4F8FB] dark:bg-gray-700">
                <tr>
                  <th className="px-2  text-left text-sm font-medium text-gray-500 dark:text-gray-300 r">
                    <div className="flex items-center ">
                      Role Name
                      <button className="text-gray-400 text-xs  hover:text-black">
                        <span className="font-medium text-[10px] ml-[1px] ">
                          &#8597;
                        </span>
                      </button>
                    </div>
                  </th>
                  <th className="px-2  text-left text-sm font-medium text-gray-500 dark:text-gray-300">
                    <div className="flex items-center ">
                      Description
                      <button className="text-gray-400 text-xs hover:text-black">
                        <span className="font-medium text-[10px] ml-[1px] ">
                          &#8597;
                        </span>
                      </button>
                    </div>
                  </th>
                  <th className="px-2  text-left text-sm font-medium text-gray-500 dark:text-gray-300 ">
                    <div className="flex items-center ">Action</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isTableLoading ? (
                  // Show shimmer rows during pagination loading
                  Array.from({ length: 5 }).map((_, index) => (
                    <ShimmerRow key={`shimmer-${index}`} />
                  ))
                ) : roles.length > 0 ? (
                  roles.map((role: any) => (
                    <tr
                      key={role.id}
                      className="bg-white dark:bg-gray-900 border-b border-[#e3e3e3] dark:border-[#e5e5e5] hover:bg-gray-50 dark:hover:bg-gray-800 text-xs transition-colors duration-200"
                    >
                      <td className="px-2 text-sm text-gray-600">
                        {" "}
                        <div className="min-w-0 flex-1">
                          <button
                            onClick={() =>
                              fetchRolePermissions(role.id, role.role_name)
                            }
                            className="font-medium text-blue-600 dark:text-blue-500 hover:underline transition-colors duration-200 text-left"
                          >
                            {role.role_name}
                          </button>
                          {/* Mobile view additional info */}
                          <div className="sm:hidden mt-1 text-xs text-gray-600 dark:text-gray-400">
                            {role.description || "No description"}
                          </div>
                        </div>
                      </td>
                      <td className="px-2 text-sm text-gray-600">
                        {" "}
                        {role.description || "No description"}
                      </td>
                      <td className="px-2 text-sm text-gray-600">
                        <div className="flex space-x-2 justify-start text-blue-600 dark:text-blue-500">
                          <button
                            className="flex items-center gap-1 text-[#666] dark:text-slate-400 text-[12px] hover:underline transition-colors duration-200"
                            onClick={() => {
                              sessionStorage.setItem(
                                "roles_should_refresh",
                                "true"
                              );
                              router.push(
                                `/admin/createroles?role=${encodeURIComponent(JSON.stringify(role))}`
                              );
                            }}
                          >
                            Edit
                          </button>
                          <div className="text-[#666]">|</div>
                          <button
                            onClick={() => openConfirmModal(role.id)}
                            className="flex items-center gap-1 text-[12px] text-red-500 dark:text-red-400 hover:underline transition-colors duration-200"
                            title="Delete Role"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.7223 12.7585C14.7426 12.3448 14.4237 11.9929 14.01 11.9726C13.5963 11.9522 13.2444 12.2711 13.2241 12.6848L12.9999 17.2415C12.9796 17.6552 13.2985 18.0071 13.7122 18.0274C14.1259 18.0478 14.4778 17.7289 14.4981 17.3152L14.7223 12.7585Z"
                                fill="#F44336"
                              />
                              <path
                                d="M9.98802 11.9726C9.5743 11.9929 9.25542 12.3448 9.27577 12.7585L9.49993 17.3152C9.52028 17.7289 9.87216 18.0478 10.2859 18.0274C10.6996 18.0071 11.0185 17.6552 10.9981 17.2415L10.774 12.6848C10.7536 12.2711 10.4017 11.9522 9.98802 11.9726Z"
                                fill="#F44336"
                              />
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M10.249 2C9.00638 2 7.99902 3.00736 7.99902 4.25V5H5.5C4.25736 5 3.25 6.00736 3.25 7.25C3.25 8.28958 3.95503 9.16449 4.91303 9.42267L5.54076 19.8848C5.61205 21.0729 6.59642 22 7.78672 22H16.2113C17.4016 22 18.386 21.0729 18.4573 19.8848L19.085 9.42267C20.043 9.16449 20.748 8.28958 20.748 7.25C20.748 6.00736 19.7407 5 18.498 5H15.999V4.25C15.999 3.00736 14.9917 2 13.749 2H10.249ZM14.499 5V4.25C14.499 3.83579 14.1632 3.5 13.749 3.5H10.249C9.83481 3.5 9.49902 3.83579 9.49902 4.25V5H14.499ZM5.5 6.5C5.08579 6.5 4.75 6.83579 4.75 7.25C4.75 7.66421 5.08579 8 5.5 8H18.498C18.9123 8 19.248 7.66421 19.248 7.25C19.248 6.83579 18.9123 6.5 18.498 6.5H5.5ZM6.42037 9.5H17.5777L16.96 19.7949C16.9362 20.191 16.6081 20.5 16.2113 20.5H7.78672C7.38995 20.5 7.06183 20.191 7.03807 19.7949L6.42037 9.5Z"
                                fill="#F44336"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      No roles found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer with Pagination and Page Size Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:bg-gray-800 dark:text-white text-xs gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-thin text-xs">
                Showing {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, totalCount)} of {totalCount}{" "}
                entries
              </div>

              {/* Page Size Selector */}
              <div className="flex items-center space-x-2">
                <label
                  htmlFor="entriesPerPage"
                  className="text-sm text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3"
                >
                  Entries per page:
                </label>

                <div className="relative" ref={pageSizeDropdownRef}>
                  <button
                    onClick={() =>
                      setShowPageSizeDropdown(!showPageSizeDropdown)
                    }
                    className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <span>{pageSize}</span>
                    <svg
                      className={`w-4 h-4 text-gray-600 transform transition-transform ${
                        showPageSizeDropdown ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {showPageSizeDropdown && (
                    <div className="absolute left-0 mt-[6px] w-14 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                      <div className="py-1">
                        {[10, 20, 50, 100, 200].map((size) => (
                          <button
                            key={size}
                            onClick={() => handlePageSizeChange(size)}
                            className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${
                              pageSize === size
                                ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center space-x-2">
              {/* Previous Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || isTableLoading}
                className="flex items-center gap-1 px-3 py-1 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isTableLoading && currentPage > 1 ? (
                  <>
                    <div className="w-2.5 h-2.5 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                  </>
                )}
              </button>

              {/* Page Counter */}
              <span className="px-2 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                {currentPage} of {totalPages}
              </span>

              {/* Next Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || isTableLoading}
                className="flex items-center gap-1 px-3 py-1 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isTableLoading && currentPage < totalPages ? (
                  <>
                    <span className="hidden sm:inline">Next</span>
                    <span className="sm:hidden">Next</span>
                    <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Next</span>
                    <span className="sm:hidden">Next</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolesTable;
