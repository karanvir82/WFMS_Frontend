"use client";

import React from "react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { PageHeader } from "@/components/common/PageHeader";
import {
  reburismentHref,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import type { ReimbursementHeaderProps } from "../types/reimbursement.types";

const ReimbursementHeader: React.FC<ReimbursementHeaderProps> = ({
  canCreateClaim,
  onAddClaim,
  onOpenDisbursement,
  onOpenSummary,
}) => {
  return (
    <div className="flex justify-between items-center mb-1 mt-[-10px]">
      <div className="flex items-center space-x-2">
        <PageHeader
          title="Reimbursement List"
          dropdownItems={[
            {
              label: "Summary",
              onClick: onOpenSummary,
            },
            {
              label: "Disbursement",
              onClick: onOpenDisbursement,
            },
          ]}
        />
      </div>
      <div className="flex items-center space-x-1">
        <Breadcrumbs
          items={[{ label: reimbursementLabel, href: reburismentHref }]}
        />
        <button
          onClick={onAddClaim}
          className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm transition-colors"
          disabled={!canCreateClaim}
        >
          <span>Add New Claim</span>
          <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
            +
          </span>
        </button>
      </div>
    </div>
  );
};

export default ReimbursementHeader;
