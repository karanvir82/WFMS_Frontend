"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const RolesTable = () => {
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<number | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewRolePermissions, setViewRolePermissions] = useState<any>({});
  const [viewRoleName, setViewRoleName] = useState("");
  const [currentPage, setCurrentPage] = useState(1); // Add state for current page
  const [totalPages, setTotalPages] = useState(1); // Add state for total pages
  const router = useRouter();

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

  const fetchRoles = async (page: number = 1) => {
    try {
      setIsLoading(true);
      const response = await fetchWithAuth(
        `http://69.62.85.16:8000/roles/get-roles?page=${page}&page_size=10&is_active=1`,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      const activeRoles = data.data.roles.filter((role: any) => role.is_active === 1);
      setRoles(activeRoles);
      setTotalPages(data.data.total_pages); // Set total pages from response
    } catch (error) {
      console.error("Error fetching roles:", error);
      setModalMessage("Failed to fetch roles.");
      setIsSuccess(false);
      setShowModal(true);
    } finally {
      setIsLoading(false);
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
    } catch (error) {
      console.error("Error fetching role permissions:", error);
      setModalMessage("Failed to fetch role permissions.");
      setIsSuccess(false);
      setShowModal(true);
    }
  };

  useEffect(() => {
    fetchRoles(currentPage);
  }, [currentPage]);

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
    setShowViewModal(false);
    setViewRolePermissions({});
    setViewRoleName("");
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4 relative text-md">
        <h2 className="relative text-md text-[#000] dark:text-gray-100 mb-4 after:content-[''] after:absolute after:bottom-[-2px] after:left-[40%] after:-translate-x-1/2 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
          Roles
        </h2>
        <button className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">
          <Link href={{ pathname: "/admin/createroles" }}>New Role</Link>
        </button>
      </div>

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg w-[75%]">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">
                Role Name
              </th>
              <th scope="col" className="px-6 py-3">
                Description
              </th>
              <th scope="col" className="px-6 py-3 text-right pr-10">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 5 }).map((_, index) => (
                <tr
                  key={index}
                  className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 animate-pulse"
                >
                  <td className="px-6 py-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-3/4"></div>
                  </td>
                  <td className="px-6 py-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-5/6"></div>
                  </td>
                  <td className="px-6 py-2 flex space-x-2 justify-end">
                    <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-12"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-12"></div>
                  </td>
                </tr>
              ))
              : roles.map((role: any) => (
                <tr
                  key={role.id}
                  className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="px-6 py-2 font-medium text-gray-900 dark:text-white">
                    <button
                      onClick={() => fetchRolePermissions(role.id, role.role_name)}
                      className="text-blue-600 dark:text-blue-500 hover:underline"
                    >
                      {role.role_name}
                    </button>
                  </td>
                  <td className="px-6 py-2 text-gray-600 dark:text-gray-300">
                    {role.description || "No description"}
                  </td>
                  <td className="px-6 py-2 flex space-x-2 justify-end text-blue-600 dark:text-blue-500">
                    <Link
                      href={{
                        pathname: "/admin/createroles",
                        query: { role: JSON.stringify(role) },
                      }}
                      className="flex items-center gap-1 text-[#666] dark:text-slate-400 text-[12px] hover:underline"
                    >
                      Edit
                    </Link>
                    <div className="text-[#666]">|</div>
                    <button
                      onClick={() => openConfirmModal(role.id)}
                      className="flex items-center gap-1 text-[12px] text-red-500 dark:text-red-400 hover:underline"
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
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-gray-700 dark:text-gray-300">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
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

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Confirm Deletion
            </h3>
            <p className="mt-2 text-gray-700 dark:text-gray-300">
              Are you sure you want to delete this role?
            </p>
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={closeConfirmModal}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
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

      {showViewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-lg w-full flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Permissions for {viewRoleName}
            </h3>
            <div className="flex-1 overflow-y-auto max-h-[60vh] space-y-6">
              {Object.entries(viewRolePermissions).length > 0 ? (
                Object.entries(viewRolePermissions).map(([featureName, accessLevels], index) => {
                  const levels = accessLevels as string[];
                  return (
                    <div key={index} className="mb-6">
                      <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                        {featureName}
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-gray-100 dark:bg-gray-700">
                              {["Edit", "View", "Create", "Delete", "Approve"].map((access) => (
                                <th
                                  key={access}
                                  className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-700 dark:text-gray-300"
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
                                  className="border border-gray-300 dark:border-gray-600 px-4 py-2"
                                >
                                  {levels.includes(access) || levels.includes("Full Access") ? (
                                    <span className="text-green-600 dark:text-green-400">✔</span>
                                  ) : (
                                    <span className="text-red-600 dark:text-red-400">✘</span>
                                  )}
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-600 dark:text-gray-300 text-center">
                  No permissions found.
                </p>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={closeViewModal}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesTable;