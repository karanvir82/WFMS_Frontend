"use client";

import React from "react";

import AccessGate from "@/components/common/AccessGate";
import { PermissionIcon } from "@/components/Admin/svg/svg";
import type { ReimbursementAccessGateProps } from "@/features/reimbursement/record/types/reimbursement.types";
import {
  approve,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";

const ReimbursementAccessGate: React.FC<ReimbursementAccessGateProps> = ({
  children,
}) => {
  return (
    <AccessGate
      featureName="Reimbursement"
      deniedContent={
        <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="flex items-center justify-center h-24 w-24 rounded-full bg-red-100 dark:bg-red-900 mb-4">
              <PermissionIcon className="w-12 h-12 text-[#5C5C5C] mb-2" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Access Denied
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md">
              You don't have the necessary permissions to access the reimbursement
              management section. Please contact your administrator if you believe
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
      }
      loadingContent={<div className="relative w-full h-full bg-white">Loading...</div>}
    >
      {({ permissions, sessionStatus, role }) => {
        const canView = permissions[view] || false;
        const canCreate = permissions[create] || false;
        const canEdit = permissions[edit] || false;
        const canDelete = permissions[Delete] || false;
        const canApprove = permissions[approve] || false;
        const hasFullAccess = permissions[full_access] || false;

        return (
          <>
            {children({
              canView,
              canCreate,
              canEdit,
              canDelete,
              canApprove,
              hasFullAccess,
              sessionStatus,
              role,
            })}
          </>
        );
      }}
    </AccessGate>
  );
};

export default ReimbursementAccessGate;
