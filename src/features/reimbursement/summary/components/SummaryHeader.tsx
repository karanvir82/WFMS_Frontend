"use client";

import React from "react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { PageHeader } from "@/components/common/PageHeader";
import {
  reburismentHref,
  reburismentSummaryHref,
  reburismentSummaryLabel,
  reimbursementLabel,
} from "@/utils/breadCrumbsConstant";
import type { SummaryHeaderProps } from "../types/summary.types";

const SummaryHeader: React.FC<SummaryHeaderProps> = ({
  onOpenReimbursement,
  onOpenDisbursement,
}) => {
  return (
    <div className="flex justify-between items-center mb-1 mt-[-10px]">
      <div className="flex items-center space-x-2">
        <PageHeader
          title="Summary"
          dropdownItems={[
            {
              label: "Reimbursement List",
              onClick: onOpenReimbursement,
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
          items={[
            { label: reimbursementLabel, href: reburismentHref },
            { label: reburismentSummaryLabel, href: reburismentSummaryHref },
          ]}
        />
      </div>
    </div>
  );
};

export default SummaryHeader;
