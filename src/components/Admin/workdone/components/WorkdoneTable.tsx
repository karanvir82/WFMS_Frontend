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
import { formatDisplayDate } from "../utils/helper";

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
  submittingSiteId,
  isLoading,
  handleCancel,
  onRowSubmit,
  rowSubmitting,
  onRevert,
  reverting,
  revertingSiteId,
  date_filter,
  from_date,
  to_date,
  columnFilters,
  setColumnFilters,
  isPM,
  isDH,
  handleCancelExpanded,
}) => {
  const isSelectionEnabled =
    activeTab === "Work Done Submission" &&
    isDH 
    
  const renderExpandedRow = (record: WorkDoneItem) => {
    const rows = getExpandedRows(record);
 if (!rows.length) {
  return (
    <tr className="">
   
      <td colSpan={13} className="text-center py-3 text-xs text-gray-600">
        No Record Found
      </td>
      <td colSpan={11}></td>
      
    </tr>
  );
}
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

        {rows.map((row, i) => {
          const isSubmittingCurrentRow = Boolean(
            isSubmitting && submittingSiteId === record.id,
          );
          const isAnotherRowSubmitting =
            isSubmitting && submittingSiteId !== null && submittingSiteId !== record.id;

          const isRevertingCurrentRow = Boolean(
            reverting && revertingSiteId === record.id,
          );
          const isAnotherRowReverting =
            reverting && revertingSiteId !== null && revertingSiteId !== record.id;

          return (
            <tr
  key={row.id ?? i}
  className={cn(
    "bg-gray-50/30 hover:bg-gray-50 border-none",
    row.wd_status === "READY FOR WCC SUBMISSION" && activeTab!== "Work Done Submission" 
      ? "text-[#CFCFCF]"
      : "text-gray-13"
  )}
>
            <td></td>
            <td className="px-2 py-1 text-xs">{formatDisplayDate(row?.start_date)}</td>
            <td className="px-2 py-1 text-xs">{row.assignee}</td>
            <td className="px-2 py-1 text-xs">{row.type}</td>

            {/* Activity + Buttons */}
            <td className="px-2 py-1 text-xs">
              <div className="flex gap-2 items-center">
                {(isPM || isDH) &&
                  activeTab !== "Unassigned" &&
                  activeTab !== "Pending" && (
                    <input
                      type="checkbox"
                      disabled={
    activeTab === "Work Done Submission"
      ? (row.wd_status !== "READY FOR WCC SUBMISSION" || row.status !== "COMPLETED")
      : row.status !== "COMPLETED" || row.wd_status=== "READY FOR WCC SUBMISSION" || row.wd_status === "SUBMITTED FOR WCC"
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
                        row.status !== "COMPLETED" &&
                          "cursor-not-allowed opacity-80",
                      )}
                    />
                  )}
                {row.activity_name}
              </div>

              {/* Buttons only on first expanded row */}
            </td>

            <td className="px-2 py-1 text-xs">
            <StatusBadge
  status={row.status}
  className={cn(
    "text-[10px]",
    row.wd_status === "READY FOR WCC SUBMISSION" && activeTab!== "Work Done Submission" && "text-[#CFCFCF] border-[#CFCFCF]"
  )}
/>
            </td>
            <td className="px-2 py-1 text-xs">
            <StatusBadge
  status={row.wd_status}
  className={cn(
    "text-[10px]",
    row.wd_status === "READY FOR WCC SUBMISSION" && activeTab!== "Work Done Submission" && "text-[#CFCFCF] border-[#CFCFCF]"
  )}
/>
            </td>
            <td className={`px-2 py-1 text-xs ${row.wd_status === "READY FOR WCC SUBMISSION" && activeTab!== "Work Done Submission" ? "text-[#CFCFCF]" : "text-yellow-light-3"}`}>
              ₹ {row.wd_amount}
            </td>
            {i === 0 &&
              (isPM || isDH) &&
              activeTab !== "Unassigned" &&
              activeTab !== "Pending" && (
                <div className=" flex items-center gap-2 -mt-2">
                  {activeTab !== "Work Done Submission" && (
                    <Button
                      variant="secondary"
                      size="xs"
                      disabled={
                        !checkedRows.some(
                          (item) => item.work_site_id === record.id,
                        ) || isAnotherRowSubmitting
                      }
                      isLoading={isSubmittingCurrentRow}
                      onClick={() => onSubmit?.(record.id)}
                    >
                      {isSubmittingCurrentRow ? "Submitting..." : "Submit"}
                    </Button>
                  )}
                 
                  {activeTab === "Work Done Submission" && isDH &&(
                    <div className="">
                      <Button
                        variant="outline"
                        size="xs"
                       
                        disabled={
                          !checkedRows.some(
                            (item) => item.work_site_id === record.id,
                          ) || isAnotherRowReverting
                        }
                        className="bg-[#F9F9F9] "
                        isLoading={isRevertingCurrentRow}
                        onClick={() => onRevert?.(record.id)}
                      >
                        {isRevertingCurrentRow ? "Reverting" : "Revert"}
                      </Button>
                    </div>
                  )}
                  
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={handleCancelExpanded}
                      disabled={
                        !checkedRows.some(
                          (item) => item.work_site_id === record.id,
                        )
                      }
                    >
                      Cancel
                    </Button>
                  
                </div>
              )}
            <td colSpan={11}></td>
          </tr>
          );
        })}
      </>
    );
  };

  return (
    <>
      <div className="relative mt-2 flex items-center gap-2">
        {/* Left: Tabs */}
        <div className="flex-1 min-w-0">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />
        </div>
        {activeTab === "Work Done Submission" && isDH&& (
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="secondary"
              size="xs"
              disabled={selectedRows.length === 0 || rowSubmitting}
              onClick={onRowSubmit}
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
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
            key={activeTab}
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
