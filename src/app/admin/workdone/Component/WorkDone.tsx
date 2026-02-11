"use client";

import React, { useState, useEffect, useRef } from "react";
import { MoreHorizontal, ImportIcon, ArrowDownLeft } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { dprHref, dprLabel } from "@/utils/breadCrumbsConstant";

import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon } from "@/components/Admin/svg/svg";
import { PageHeader } from "@/components/common/PageHeader";
import SummarySection from "@/components/Admin/ui/Summary/SummarySection";
import Filter from "@/components/common/Filter";
import Tabs from "@/components/Admin/ui/tab/Tab";

const WorkDone: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string | number>("All Sites");
  const [searchQuery, setSearchQuery] = useState("");

  const handleImport = () => {};
  const handleExport = () => {};
  const [filters, setFilters] = useState<any>({});

  const tabs = [
    { id: "All Sites", label: "All Sites", count: 27 },
    { id: "Completed", label: "Completed" },
    { id: "Pending", label: "Pending" },
    { id: "Unassigned", label: "Unassigned" },
    { id: "Work Done Submission", label: "Work Done Submission" },
    { id: "All Tasks", label: "All Tasks", count: 28 },
  ];

  return (
    <div className="bg-white dark:bg-gray-900 pb-1.5  relative">
      <div className="flex justify-between items-center mb-1 mt-[-14px]">
        <div className="flex items-center space-x-2">
          <PageHeader title="DPR" />
        </div>
        <div className="flex items-center space-x-1 ">
          <Breadcrumbs items={[{ label: dprLabel, href: dprHref }]} />

          {/* DATE FILTER DROPDOWN */}
          <div className="relative mt-2">
            <Filter
              onFilterChange={(newFilters) => {
                setFilters(newFilters);
                setSearchQuery(newFilters.keyword || "");
              }}
              showKeyword={false}
              showAddFilter={false}
            />
          </div>
          <div className="relative ">
            <MenuDropdown
              trigger={<MoreHorizontal className="w-4 h-4 rotate-90 " />}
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
      </div>

      <SummarySection
        heading="PAYMENT SUMMARY"
        items={[
          {
            title: "Total Work Done this Month",
            count: "₹ 2,634,567",
            icon: (
              <ArrowDownLeft
                size={25}
                strokeWidth={2}
                className="text-orange-light-2 rounded-full"
              />
            ),
            bg: "bg-orange-light-1",
          },
          {
            title: "Work-Done Today",
            count: "₹ 63,456",
          },
          {
            title: "Active Resources",
            count: 63,
          },
          {
            title: "Active Sites Today(15/Jan/26)",
            count: 27,
          },
          {
            title: "Total Cost",
            count: "₹ 41***67",
          },
        ]}
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
};
export default WorkDone;
