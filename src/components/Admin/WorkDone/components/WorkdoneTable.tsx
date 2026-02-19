"use client";

import React from "react";
import Tabs from "@/components/Admin/ui/tab/Tab";
import { DataTable } from "@/components/Admin/ui/table";
import { Column } from "@/types/tables";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "../../ui/button";
import { cn } from "@/utils/classMerge";
import { WorkDoneItem, WorkDoneTableProps } from "../types/workdone.types";
import { getExpandedRows } from "../utils/helper";
import TasksContent from "./TaskContent";

const WorkDoneTableSection: React.FC<WorkDoneTableProps> = ({
  tabs,
  activeTab,
  onTabChange,
  data,
  columns,
  sortField,
  sortDirection,
  onSort,
  searchQuery,
  onSearchChange,
  pagination,
  isCustomizeOpen,
  setIsCustomizeOpen,
  allColumns,
  visibleColumns,
  setVisibleColumns,
  checkedRows,
  handleCheckboxChange,
  // New props for selection
  selectedRows = [],
  handleRowSelect,
  handleSelectAll,
  isRowSelectable,
  onSubmit,
  isSubmitting,
  isLoading,
  handleCancel,
  onRowSubmit,
  rowSubmitting,
  onRevert,
  reverting,
  date_filter,
  from_date,
  to_date,
}) => {
  const isSelectionEnabled = activeTab === "Work Done Submission";
  const renderExpandedRow = (record: WorkDoneItem) => {
    const rows = getExpandedRows(record);
    if (!rows.length) return null;
    return (
      <>
        {/* Header Row */}
        <tr className="bg-white animate-in fade-in slide-in-from-top-1 duration-200">
          <td className="py-1"></td>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            Start Date
          </th>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            Assignee
          </th>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            Type
          </th>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            Activity
          </th>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            Status
          </th>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            WD Status
          </th>
          <th className="py-1 px-2 text-xs font-semibold text-gray-13 text-left align-top">
            Amount
          </th>
        </tr>

        {rows.map((row, i) => (
          <tr
            key={row.id ?? i}
            className="bg-gray-50/30 hover:bg-gray-50 border-none text-gray-13"
          >
            <td></td>
            <td className="px-2 py-1 text-xs">{row.start_date}</td>
            <td className="px-2 py-1 text-xs">{row.assignee}</td>
            <td className="px-2 py-1 text-xs">{row.type}</td>

            {/* Activity + Buttons */}
            <td className="px-2 py-1 text-xs">
              <div className="flex gap-2 items-center">
                {activeTab !== "Completed" &&
                  activeTab !== "Work Done Submission" && (
                    <input
                      type="checkbox"
                      disabled={
                        row.status !== "Pending" && row.status !== "OPEN"
                      }
                      checked={checkedRows.some(
                        (item) =>
                          item.work_assignment_id === row.work_assignment_id,
                      )}
                      onChange={(e) =>
                        handleCheckboxChange(
                          record.id,
                          row.work_assignment_id,
                          e.target.checked,
                        )
                      }
                      className={cn(
                        "w-2.5 h-2.5 cursor-pointer",
                        row.status !== "Pending" &&
                          row.status !== "OPEN" &&
                          "cursor-not-allowed opacity-50",
                      )}
                    />
                  )}
                {row.activity_name}
              </div>

              {/* Buttons only on first expanded row */}
            </td>

            <td className="px-2 py-1 text-xs">
              <StatusBadge status={row.status} className="text-xs" />
            </td>
            <td className="px-2 py-1 text-xs">
              <StatusBadge status={row.wd_status} className="text-xs" />
            </td>
            <td className="px-2 py-1 text-xs text-yellow-light-3">
              ₹ {row.wd_amount}
            </td>
            {i === 0 &&
              activeTab !== "Completed" &&
              activeTab !== "Work Done Submission" && (
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={checkedRows.length === 0}
                    isLoading={rowSubmitting}
                    onClick={onRowSubmit}
                  >
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </Button>

                  <Button
                    variant="outline"
                    size="xs"
                    disabled={checkedRows.length === 0}
                    className="bg-[#F9F9F9]"
                    isLoading={reverting}
                    onClick={onRevert}
                  >
                    {reverting ? "Reverting" : "Revert"}
                  </Button>
                </div>
              )}
            <td colSpan={11}></td>
          </tr>
        ))}
      </>
    );
  };

  return (
    <>
      <div className="relative mt-2 flex justify-between items-center">
        {/* Left: Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />
        {activeTab === "Work Done Submission" && (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="xs"
              disabled={selectedRows.length === 0 || isSubmitting}
              onClick={onSubmit}
            >
              Submit
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={handleCancel}
              disabled={selectedRows.length === 0}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
      {/* Table */}
      {activeTab === "All Tasks" ? (
        <TasksContent
          date_filter={date_filter}
          from_date={from_date}
          to_date={to_date}
        />
      ) : (
        <DataTable
          data={data}
          columns={columns}
          keyField="id"
          sortColumn={sortField as string}
          sortDirection={sortDirection}
          onSort={onSort}
          renderExpandedRow={renderExpandedRow}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onCustomizeColumns={() => setIsCustomizeOpen(true)}
          pagination={pagination}
          rowClassName={(row) => cn("whitespace-nowrap")}
          tableClassName="overflow-x-auto"
          enableSelection={isSelectionEnabled}
          selectedRows={isSelectionEnabled ? selectedRows : []}
          onRowSelect={isSelectionEnabled ? handleRowSelect : undefined}
          onSelectAll={isSelectionEnabled ? handleSelectAll : undefined}
          isRowSelectable={isRowSelectable}
          isLoading={isLoading}
        />
      )}

      {/* Customize */}

      <CustomizeColumnsModal
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        columns={allColumns.map((col) => ({
          key: col.accessorKey as string,
          label: col.header as string,
        }))}
        selectedColumns={visibleColumns}
        onSave={(cols) => {
          setVisibleColumns(cols as string[]);

          setIsCustomizeOpen(false);
        }}
        title="Customize Work Done Columns"
      />
    </>
  );
};

export default WorkDoneTableSection;
