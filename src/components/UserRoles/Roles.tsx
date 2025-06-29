"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const RolesTable = () => {
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<number | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isViewModalAnimating, setIsViewModalAnimating] = useState(false);
  const [viewRolePermissions, setViewRolePermissions] = useState<any>({});
  const [viewRoleName, setViewRoleName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize] = useState(10);
  const router = useRouter();

  // Refs for click-outside functionality
  const viewModalRef = useRef<HTMLDivElement>(null);
  const confirmModalRef = useRef<HTMLDivElement>(null);
  const successModalRef = useRef<HTMLDivElement>(null);

  // Shimmer Loading Component
  const ShimmerRow = () => (
    <tr className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 animate-pulse">
      <td className="px-4 py-1 flex items-center gap-2">
        <div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-1"></div>
        </div>
      </td>
      <td className="px-4 py-1">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
      </td>
      <td className="pr-10 py-1 text-right">
        <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div>
      </td>
    </tr>
  );

  // Click outside functionality
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close view modal when clicking outside
      if (viewModalRef.current && !viewModalRef.current.contains(target) && showViewModal) {
        closeViewModal();
      }

      // Close confirm modal when clicking outside
      if (confirmModalRef.current && !confirmModalRef.current.contains(target) && showConfirmModal) {
        closeConfirmModal();
      }

      // Close success modal when clicking outside
      if (successModalRef.current && !successModalRef.current.contains(target) && showModal) {
        closeModal();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showViewModal, showConfirmModal, showModal]);

  // Handle Escape key to close modals
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showViewModal) {
          closeViewModal();
        }
        if (showConfirmModal) {
          closeConfirmModal();
        }
        if (showModal) {
          closeModal();
        }
      }
    };

    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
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

  const refreshAccessToken = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) throw new Error("No refresh token available");

      const response = await fetch("http://69.62.85.16:8000/refresh-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) throw new Error("Failed to refresh token");

      const data = await response.json();
      localStorage.setItem("access_token", data.access_token);
      return data.access_token;
    } catch (error) {
      console.error("Error refreshing token:", error);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setModalMessage("Session expired. Please log in again.");
      setIsSuccess(false);
      setShowModal(true);
      setTimeout(() => router.push("/login"), 2000);
      return null;
    }
  };

  const fetchWithAuth = async (url: string, options: RequestInit) => {
    let token = localStorage.getItem("access_token");
    const headers = { ...options.headers, Authorization: `Bearer ${token}` };

    let response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      token = await refreshAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        response = await fetch(url, { ...options, headers });
      }
    }

    return response;
  };

  const fetchRoles = async (page: number = 1, isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setIsLoading(true);
      } else {
        setIsTableLoading(true);
      }

      const response = await fetchWithAuth(
        `http://69.62.85.16:8000/roles/get-roles?page=${page}&page_size=${pageSize}&is_active=1`,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      const activeRoles = data.data.roles.filter((role: any) => role.is_active === 1);
      setRoles(activeRoles);
      setTotalPages(data.data.total_pages || 1);
      setTotalCount(data.data.total_records || 0);
    } catch (error) {
      console.error("Error fetching roles:", error);
      setModalMessage("Failed to fetch roles.");
      setIsSuccess(false);
      setShowModal(true);
    } finally {
      if (isInitialLoad) {
        setIsLoading(false);
      } else {
        setIsTableLoading(false);
      }
    }
  };

  const fetchRolePermissions = async (roleId: number, roleName: string) => {
    try {
      const response = await fetchWithAuth(
        `http://69.62.85.16:8000/roles/get-role/${roleId}`,
        {
          headers: { "Content-Type": "application/json" },
        }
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

  useEffect(() => {
    if (currentPage === 1 && roles.length === 0) {
      // Initial load
      fetchRoles(currentPage, true);
    } else {
      // Pagination
      fetchRoles(currentPage, false);
    }
  }, [currentPage, pageSize]);

  const handleDelete = async () => {
    if (!roleToDelete) return;

    try {
      const response = await fetchWithAuth(
        "http://69.62.85.16:8000/roles/delete-roles",
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role_id: [roleToDelete] }),
        }
      );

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
      setTimeout(() => setShowModal(false), 2000);
    } catch (error) {
      console.error("Deletion error:", error);
      setModalMessage("Failed to delete role.");
      setIsSuccess(false);
      setShowModal(true);
    } finally {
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

  if (isLoading) {
    return (
      <div className="w-[75%] mt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
        </div>

        <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-8">
          <table className="w-full text-xs text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-[#f4f8fb] dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Role Name</th>
                <th className="px-4 py-3">Description</th>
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

        <div className="flex items-center justify-between px-4 py-2 text-xs bg-white border-t dark:bg-gray-800 dark:text-white">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 animate-pulse"></div>
          <div className="flex items-center space-x-2">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-12 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[75%] mt-6">
      {/* Success/Error Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div
            ref={successModalRef}
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full"
          >
            <h3
              className={`text-lg font-semibold ${isSuccess ? "text-green-600" : "text-red-600"
                } dark:${isSuccess ? "text-green-400" : "text-red-400"}`}
            >
              {isSuccess ? "Success" : "Error"}
            </h3>
            <p className="mt-2 text-gray-700 dark:text-gray-300">{modalMessage}</p>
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div
            ref={confirmModalRef}
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Confirm Deletion
            </h3>
            <p className="mt-2 text-gray-700 dark:text-gray-300">
              Are you sure you want to delete this role?
            </p>
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={closeConfirmModal}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Confirm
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
            className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${isViewModalAnimating ? 'opacity-30' : 'opacity-0'
              }`}
          />
          {/* Modal */}
          <div
            ref={viewModalRef}
            className={`fixed top-0 right-0 h-full bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto z-50 transform transition-all duration-300 ease-in-out ${isViewModalAnimating
              ? 'translate-x-0 opacity-100'
              : 'translate-x-full opacity-0'
              }`}
            style={{ width: "50%", height: "100%" }}
          >
            <div className="py-6 h-full">
              <div className="flex">
                <div className="w-full">
                  <div className="flex items-center justify-between px-6">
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
                        className="text-sm text-gray-500 dark:text-grey-100"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  <div className="text-sm border-b border-grey-300 mt-4 px-6 relative after:content-[''] after:absolute after:bottom-[-1px] after:left-[6.3%] after:-translate-x-1/2 after:w-[80px] after:h-[2px] after:bg-blue-500 after:rounded-[2px]">
                    Permission Details
                  </div>
                  <div className="px-6 py-4 space-y-6 text-xs mt-8">
                    {Object.entries(viewRolePermissions).length > 0 ? (
                      Object.entries(viewRolePermissions).map(([featureName, accessLevels], index) => {
                        const levels = accessLevels as string[];
                        return (
                          <div key={index} className="border border-gray-200 rounded-md shadow-sm overflow-hidden">
                            <div className="bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">{featureName}</div>
                            <div className="p-4 bg-white">
                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                  <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-700">
                                      {["Edit", "View", "Create", "Delete", "Approve"].map((access) => (
                                        <th
                                          key={access}
                                          className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-300"
                                        >
                                          {access}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr className="bg-white dark:bg-gray-800">
                                      {["Edit", "View", "Create", "Delete", "Approve"].map((access) => (
                                        <td
                                          key={access}
                                          className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center"
                                        >
                                          {levels.includes(access) || levels.includes("Full Access") ? (
                                            <span className="inline-flex items-center justify-center w-5 h-5 bg-green-100 dark:bg-green-900 rounded-full">
                                              <svg className="w-3 h-3 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                              </svg>
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center justify-center w-5 h-5 bg-red-100 dark:bg-red-900 rounded-full">
                                              <svg className="w-3 h-3 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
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
                      })
                    ) : (
                      <div className="text-center py-8">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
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

      <div className="flex items-center justify-between mb-4">
        <h2 className="relative text-md text-[#000] dark:text-gray-100 after:content-[''] after:absolute after:bottom-[-2px] after:left-[28%] after:-translate-x-1/2 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
          Roles
        </h2>
        <div className="flex space-x-2">
          <button className="bg-primary text-white px-2 py-1 rounded hover:bg-blue-700 text-sm">
            <Link href={{ pathname: "/admin/createroles" }}>New Role</Link>
          </button>
        </div>
      </div>

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-8">
        <table className="w-full text-xs text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-[#f4f8fb] dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Role Name</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 text-right">Actions</th>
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
                  className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs transition-colors duration-200"
                >
                  <td className="px-4 py-1 font-medium text-gray-900 dark:text-white">
                    <button
                      onClick={() => fetchRolePermissions(role.id, role.role_name)}
                      className="text-blue-600 dark:text-blue-500 hover:underline transition-colors duration-200"
                    >
                      {role.role_name}
                    </button>
                  </td>
                  <td className="px-4 py-1 text-gray-600 dark:text-gray-300">
                    {role.description || "No description"}
                  </td>
                  <td className="pr-10 py-1 text-right">
                    <div className="flex space-x-2 justify-end text-blue-600 dark:text-blue-500">
                      <Link
                        href={{
                          pathname: "/admin/createroles",
                          query: { role: JSON.stringify(role) },
                        }}
                        className="flex items-center gap-1 text-[#666] dark:text-slate-400 text-[12px] hover:underline transition-colors duration-200"
                      >
                        Edit
                      </Link>
                      <div className="text-[#666]">|</div>
                      <button
                        onClick={() => openConfirmModal(role.id)}
                        className="flex items-center gap-1 text-[12px] text-red-500 dark:text-red-400 hover:underline transition-colors duration-200"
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
                <td colSpan={3} className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                  No roles found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-2 text-xs bg-white border-t dark:bg-gray-800 dark:text-white">
          <div>
            Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, totalCount)} of {totalCount} entries
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || isTableLoading}
              className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isTableLoading && currentPage > 1 ? (
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  Previous
                </div>
              ) : (
                'Previous'
              )}
            </button>
            <span className="px-2 text-gray-600 dark:text-gray-400">
              {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || isTableLoading}
              className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isTableLoading && currentPage < totalPages ? (
                <div className="flex items-center gap-1">
                  Next
                  <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                'Next'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolesTable;