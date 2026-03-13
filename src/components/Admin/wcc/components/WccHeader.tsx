"use client";

import React, { useState } from "react";
import { MoreHorizontal, ImportIcon } from "lucide-react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { poTabelHref, poTabelLabel, wccHref, wccLabel } from "@/utils/breadCrumbsConstant";
import { MenuDropdown } from "@/components/Admin/ui/ImportExportMenu/ImportExportMenu";
import { ExportIcon } from "@/components/Admin/svg/svg";
import { PageHeader } from "@/components/common/PageHeader";
import Filter from "@/components/common/Filter";
import SummarySection from "../../ui/Summary/SummarySection";
import { ExportRow, WccHeaderProps } from "../types/wcc.types";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";
import { getWccAll } from "../api/wccApi";
import { exportFields } from "../constants/wcc.constant";

/* =========================
   Export Row Type
========================= */

const WccHeader: React.FC<WccHeaderProps> = ({
  poID,
  filters,
  onFilterChange,
  items,
}) => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const handleExport = () => setIsExportModalOpen(true);
 const router=useRouter();

  const handleConfirmExport = async ({
    from_date,
    to_date,
    file_type,
  }: {
    from_date: string;
    to_date: string;
    file_type: "csv" | "xls";
  }) => {
    if (!poID) {
      toast.error("No PO selected for export");
      return;
    }

    try {
      const response = await getWccAll(Number(poID), {
        ...(filters || {}),
        from_date,
        to_date,
          is_export:true,
      });

      const payload = response?.data;
      const records = payload?.records ?? [];

      if (!records.length) {
        toast.error("No data found");
        return;
      }

      const poNumber = payload?.po?.po_number ?? "N/A";

      /* =========================
         Flatten Records
      ========================= */

      const flattenedRows: ExportRow[] = [];

      records.forEach((record: any) => {
        const base = {
          wcc_bundle_id: String(record.wcc_bundle_id ?? "N/A"),
          po_number: poNumber,
          site_id: record.site?.site_id ?? "N/A",
          wcc_status: record.wcc_status?.code ?? "N/A",
          wcc_sign_completion_date: record.wcc_sign_completion_dt ?? "N/A",
          wcc_recive_date: record.wcc_recieve_date ?? "N/A",
          wcc_no: record.wcc_no ?? "N/A",
          wcc_recieving_amt: record.wcc_recieving_amt ?? "0",
          remarks: record.remarks ?? "N/A",
        };

        const assignees = record.site?.assignees ?? [];

        if (!assignees.length) {
          flattenedRows.push({
            ...base,
            type: "N/A",
            activity: "N/A",
          });
          return;
        }

        assignees.forEach((assignee: any) => {
          const types = assignee.type ?? [];

          if (!types.length) {
            flattenedRows.push({
              ...base,
              type: "N/A",
              activity: "N/A",
            });
            return;
          }

          types.forEach((type: any) => {
            const activities = type.activities ?? [];

            if (!activities.length) {
              flattenedRows.push({
                ...base,
                type: type.name ?? "N/A",
                activity: "N/A",
              });
              return;
            }

            activities.forEach((activity: any) => {
              flattenedRows.push({
                ...base,
                type: type.name ?? "N/A",
                activity: activity.name ?? "N/A",
              });
            });
          });
        });
      });

      /* =========================
         Export File
      ========================= */

      const fileName = `wcc_export_${
        from_date ?? "all"
      }_to_${to_date ?? "all"}`;

      // CSV Export
      if (file_type === "csv") {
        const headers = exportFields.join(",");

      const rows = flattenedRows.map((row) =>
  exportFields
    .map((field) => {
      const value = String(row[field] ?? "").replace(/"/g, '""');

      // Force Excel text format
      if (field === "wcc_bundle_id") {
        return `${value}`;
      }

      return `"${value}"`;
    })
    .join(","),
);

        const csv = "\uFEFF" + [headers, ...rows].join("\n");

        const blob = new Blob([csv], {
          type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      // Real XLS (Excel 97–2003)
      else {
        const worksheet = XLSX.utils.json_to_sheet(flattenedRows);

        const colWidths = exportFields.map((header) => ({
          wch:
            Math.max(
              header.length,
              ...flattenedRows.map((row) => String(row[header] ?? "").length),
            ) + 2,
        }));

        worksheet["!cols"] = colWidths;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "WCC Export");

        XLSX.writeFile(workbook, `${fileName}.xls`, {
          bookType: "biff8", // true legacy XLS
        });
      }

      toast.success(`Exported ${flattenedRows.length} rows successfully`);
      setIsExportModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Export failed");
    }
  };

    const handleImport = () => {
        if (!poID) {
    toast.error("PO ID not found");
    return;
  }
     router.push(`/admin/wcc/upload?po_id=${poID}`);
 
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
          <PageHeader title="WCC" />
        </div>

        {/* Right */}
        <div className="flex items-center space-x-1">
          <Breadcrumbs items={[  { label: poTabelLabel, href: poTabelHref },{ label: wccLabel, href: wccHref }]} />

          {/* Filter */}
          <div className="relative mt-2">
            <Filter
              onFilterChange={onFilterChange}
              showKeyword={false}
              showAddFilter={false}
            />
          </div>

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

      <SummarySection heading="PAYMENT SUMMARY" items={items || []} />
    </>
  );
};

export default WccHeader;
