"use client";

import React from "react";
import { MoreHorizontal } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { PageHeader } from "@/components/common/PageHeader";
import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon, ImportIcon } from "@/components/Admin/svg/svg";
import type { DisbursementHeaderProps } from "../types/disbursement.types";

const DisbursementHeader: React.FC<DisbursementHeaderProps> = ({
  onOpenReimbursement,
  onOpenSummary,
  onImport,
  onExport,
}) => {
  return (
    <div className="flex justify-between items-center mb-1 mt-[-10px]">
      <div className="flex items-center space-x-2">
        <PageHeader
          title="Disbursement List"
          dropdownItems={[
            {
              label: "Reimbursement List",
              onClick: onOpenReimbursement,
            },
            {
              label: "Summary",
              onClick: onOpenSummary,
            },
          ]}
        />
      </div>

      <div className="flex items-center space-x-1">
        <Breadcrumbs
          items={[
            { label: "Reimbursement", href: "/admin/reimbursement" },
            {
              label: "Disbursement List",
              href: "/admin/reimbursement/disbursement",
            },
          ]}
        />

        <MenuDropdown
          trigger={<MoreHorizontal className="w-4 h-4 rotate-90" />}
          items={[
            {
              label: "Import",
              icon: <ImportIcon className="w-3.5 h-3.5 text-blue-600" />,
              onClick: onImport,
            },
            {
              label: "Export",
              icon: <ExportIcon className="w-3.5 h-3.5 text-blue-600" />,
              onClick: onExport,
            },
          ]}
        />
      </div>
    </div>
  );
};

export default DisbursementHeader;
