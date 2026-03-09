"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, ImportIcon } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { dprHref, dprLabel } from "@/utils/breadCrumbsConstant";

import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon } from "@/components/Admin/svg/svg";
import { PageHeader } from "@/components/common/PageHeader";
import Filter from "@/components/common/Filter";
import { WorkDoneHeaderProps } from "../types/workdone.types";
import SummarySection from "../../ui/Summary/SummarySection";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { getWorkDoneSubmissionall } from "../api/workdoneApi";
import { workDoneExportFields } from "../constants/workdone.constant";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";



const WorkDoneHeader: React.FC<WorkDoneHeaderProps> = ({
  onFilterChange,
  summaryItems,
    filters,
    canView,
}) => {
  const router = useRouter();


  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const handleExport = () => setIsExportModalOpen(true);

const handleConfirmExport = async ({
  from_date,
  to_date,
  file_type,
}: {
  from_date: string;
  to_date: string;
  file_type: "csv" | "xls";
}) => {4
  const formatDate = (date: string) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-GB"); 
};
  try {
    const response = await getWorkDoneSubmissionall({
      from_date,
      to_date,
      is_export: true,
    });

    const records = response?.data?.records ?? [];

    if (!records.length) {
      toast.error("No data found");
      return;
    }

    const flattenedRows: any[] = [];

    records.forEach((record: any) => {
   const base = {
  start_date: formatDate(record.start_date),
end_date: formatDate(record.end_date),
  site_id: record.site_id ?? "N/A",
  circle: record.circle?.name ?? "N/A",
  pm: record.pm?.name ?? "N/A",
  project: record.project?.name ?? "N/A",
  visit_number: record.visit_no ?? "N/A",
  po_number: record.po?.po_number ?? "N/A",
  status: record.status?.code ?? "N/A",

  // financial columns
  work_done: record.work_done ?? 0,
  vendor: record.vendor ?? "N/A",
  claims: record.claims ?? 0,
  salary: record.total_salary_cost ?? 0,
  transport: record.transport ?? 0,
  material: record.material ?? 0,
  misc: record.misc ?? 0,
  total_cost: record.total_cost ?? 0,
  delta: record.net_value ?? 0,
};

      const assignees = record.assignee ?? [];

      if (!assignees.length) {
        flattenedRows.push({
          ...base,
          assignee: "N/A",
          type: "N/A",
          activity: "N/A",
          amount: "0",
            activity_status: "N/A",
  wd_status: "N/A",
        });
        return;
      }

      assignees.forEach((assignee: any) => {
        const types = assignee.type ?? [];

        if (!types.length) {
          flattenedRows.push({
  ...base,
  assignee: assignee.name ?? "N/A",
  type: "N/A",
  activity: "N/A",
  activity_status: "N/A",
  wd_status: "N/A",
  amount: "0",
});
          return;
        }

        types.forEach((type: any) => {
          const activities = type.activities ?? [];

          if (!activities.length) {
            flattenedRows.push({
              ...base,
              assignee: assignee.name ?? "N/A",
              type: type.name ?? "N/A",
              activity: "N/A",
              amount: "0",
                activity_status: "N/A",
  wd_status: "N/A",
            });
            return;
          }

        activities.forEach((activity: any) => {
  flattenedRows.push({
    ...base,
    assignee: assignee.name ?? "N/A",
    type: type.name ?? "N/A",
    activity: activity.name ?? "N/A",

    activity_status: activity.status?.label ?? "N/A",      // NEW
    wd_status: activity.work_done?.status?.label ?? "N/A", // NEW

    amount: activity.work_done?.amount ?? "0",
  });
});
        });
      });
    });

    // ---------- CSV EXPORT ----------
    if (file_type === "csv") {
      const headers = workDoneExportFields.join(",");

      const rows = flattenedRows.map((row) =>
        workDoneExportFields
          .map((field) =>
            `"${String(row[field] ?? "").replace(/"/g, '""')}"`
          )
          .join(","),
      );

      const csv = "\uFEFF" + [headers, ...rows].join("\n");

      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "work_done_export.csv";
      a.click();

      URL.revokeObjectURL(url);
    }

    // ---------- XLS EXPORT ----------
    if (file_type === "xls") {
     const worksheet = XLSX.utils.json_to_sheet(flattenedRows, {
  header: workDoneExportFields,
});

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "WorkDone");

      XLSX.writeFile(workbook, "work_done_export.xls");
    }

    toast.success(`Exported ${flattenedRows.length} rows`);
  } catch (error) {
    console.error(error);
    toast.error("Export failed");
  }
};

  return (
    
      <>
          <ExportAttendanceModal
            open={isExportModalOpen}
            onClose={() => setIsExportModalOpen(false)}
            onExport={handleConfirmExport}
          />
      <div className="flex justify-between items-center mb-1 mt-[-14px]">
        {/* Left */}
        <div className="flex items-center space-x-2">
          <PageHeader title="DPR" />
        </div>

        {/* Right */}
        <div className="flex items-center space-x-1">
          <Breadcrumbs items={[{ label: dprLabel, href: dprHref }]} />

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
                label: "Export",
                icon: <ExportIcon className="w-3.5 h-3.5 text-blue-600" />,
                onClick: handleExport,
              },
            ]}
          />
        </div>
      </div>
      <SummarySection heading="PAYMENT SUMMARY" items={summaryItems||[]} />
    </>
  );
};

export default WorkDoneHeader;
