"use client";

import { poTabelHref, poTabelLabel } from "@/utils/breadCrumbsConstant";
import Filter from "../ComponentPO/Filter";
import Header from "../ComponentPO/Header";
import PoTable from "../ComponentPO/PoTableHeader";
import { usePermissions, PermissionAction } from "@/hooks/usePermissions";
import {
  approve,
  PO,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";

export default function POTable() {
  const { hasPermission } = usePermissions();

  const canView = hasPermission(PO, view);
  const canCreate = hasPermission(PO, create);
  const canEdit = hasPermission(PO, edit);
  const canDelete = hasPermission(PO, Delete);
  const canApprove = hasPermission(PO, approve);
  const hasFullAccess = hasPermission(PO, full_access);

  // Check if user has any permission to access this page
  const hasAnyPOPermission =
    canView || canCreate || canEdit || canDelete || canApprove || hasFullAccess;

  // No permissions state
  if (!hasAnyPOPermission) {
    return (
      <div className=" w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <svg
              className="h-12 w-12 text-red-600 dark:text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md">
            You don't have the necessary permissions to access the purchase
            orders section. Please contact your administrator if you believe
            this is an error.
          </p>
          <button
            onClick={() => window.history.back()}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container bg-white dark:bg-gray-900 pb-1.5">
        <Header
          title={poTabelLabel}
          showButton={canCreate || hasFullAccess}
          buttonLabel="Add PO"
          buttonLink="/admin/po/PoForm"
          breadcrumbHref={poTabelHref}
        />
        {/* <Filter /> */}
        <PoTable />
      </div>
    </>
  );
}
