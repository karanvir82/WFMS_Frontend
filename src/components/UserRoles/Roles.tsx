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
                      Delete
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