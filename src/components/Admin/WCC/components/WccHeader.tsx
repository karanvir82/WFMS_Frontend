"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, ImportIcon } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { dprHref, dprLabel, wccHref, wccLabel } from "@/utils/breadCrumbsConstant";

import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon } from "@/components/Admin/svg/svg";
import { PageHeader } from "@/components/common/PageHeader";
import Filter from "@/components/common/Filter";

import SummarySection from "../../ui/Summary/SummarySection";
import { SUMMARY_ITEMS } from "../constants/wcc.constant";
import { WccHeaderProps } from "../types/wcc.types";



const WccHeader: React.FC<WccHeaderProps> = ({ onFilterChange }) => {
  const router = useRouter();

  const handleImport = () => {};

  const handleExport = () => {};

  return (
    <>
      <div className="flex justify-between items-center mb-1 mt-[-14px]">
        {/* Left */}
        <div className="flex items-center space-x-2">
          <PageHeader title="WCC" />
        </div>

        {/* Right */}
        <div className="flex items-center space-x-1">
             <Breadcrumbs items={[{ label: wccLabel, href: wccHref }]} />

          {/* Filter */}
          <div className="relative mt-2">
            <Filter
              onFilterChange={onFilterChange}
              showKeyword={false}
              showAddFilter={false}
            />
          </div>

          {/* Import Export */}
          <MenuDropdown
            trigger={
              <MoreHorizontal className="w-4 h-4 rotate-90 cursor-pointer" />
            }
            items={[
              {
                label: "Import",
                icon: <ImportIcon className="w-3.5 h-3.5 text-blue-600" />,
                onClick: handleImport,
              },
              {
                label: "Export",
                icon: <ExportIcon className="w-3.5 h-3.5 text-blue-600" />,
                onClick: handleExport,
              },
            ]}
          />
        </div>
      </div>
      <SummarySection heading="PAYMENT SUMMARY" items={SUMMARY_ITEMS} />
    </>
  );
};

export default WccHeader;
