import type React from "react";
import { useEffect, useMemo, useState } from "react";

import type { Column } from "@/types/tables";
import CustomStatusSelect from "@/features/attendance/records/components/CustomStatusSelect";
import StatusCard from "@/components/Admin/AttendanceLanding/view";
import { formatTime } from "@/utils/helper";
import {
  admin,
  ApprovedByHR,
  approvedByAdmin,
  approvedByOps,
  approvedByPm,
  hr,
  ops,
  pm,
  Submitted,
  AppliedForLeave,
} from "@/utils/constants";
import { MoreHorizontal } from "lucide-react";
import { ViewIcon, EditIcon } from "@/components/Admin/svg/svg";
import type {
  AttendanceRecord,
  SortField,
  UseAttendanceTableOptions,
} from "@/features/attendance/records/types/attendance.types";

export type AttendanceRow = AttendanceRecord & { menu?: string };

export const useAttendanceTable = ({
  selectedColumns,
  selectedStatuses,
  selectedRowId,
  setSelectedRowId,
  searchQuery,
  role,
  statusOptions,
  getStatusDisplay,
  getStatusClasses,
  isStatusDisabled,
  onStatusSelect,
  onEdit,
}: UseAttendanceTableOptions) => {
  const [openActionDropdownId, setOpenActionDropdownId] = useState<
    number | null
  >(null);
  const [showStatusCard, setShowStatusCard] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (openActionDropdownId !== null && !target.closest(".action-menu")) {
        setOpenActionDropdownId(null);
        setShowStatusCard(false);
      }

      if (selectedRowId !== null && !target.closest("tbody tr")) {
        setSelectedRowId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openActionDropdownId, selectedRowId, setSelectedRowId]);

  const highlightMatch = (text: string) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 text-black">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const handleView = (record: AttendanceRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    if (openActionDropdownId === record.id && showStatusCard) {
      setOpenActionDropdownId(null);
      setShowStatusCard(false);
    } else {
      setOpenActionDropdownId(record.id);
      setShowStatusCard(true);
    }
  };

  const toggleActionDropdown = (recordId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (openActionDropdownId === recordId && showStatusCard) {
      setOpenActionDropdownId(null);
      setShowStatusCard(false);
    } else {
      setOpenActionDropdownId((prevId) =>
        prevId === recordId ? null : recordId
      );
      setShowStatusCard(false);
    }
  };

  const columns = useMemo<Column<AttendanceRow>[]>(() => {
    const columnMap: Record<SortField, Column<AttendanceRow>> = {
      date: {
        header: "Date",
        accessorKey: "date",
        sortable: true,
        cell: (record) => highlightMatch(record.date),
      },
      employee_name: {
        header: "Employee Name",
        accessorKey: "employee_name",
        sortable: true,
        cell: (record) => highlightMatch(record.employee_name),
      },
      clock_in: {
        header: "Clock In",
        accessorKey: "clock_in",
        sortable: true,
        cell: (record) => {
          const time = record.clock_in;
          if (!time || time.trim() === "") {
            return <span className="text-gray-400">-</span>;
          }
          return highlightMatch(formatTime(time));
        },
      },
      clock_out: {
        header: "Clock Out",
        accessorKey: "clock_out",
        sortable: true,
        cell: (record) => {
          const time = record.clock_out;
          if (!time || time.trim() === "" || time === null) {
            return <span className="text-gray-400">-</span>;
          }
          return highlightMatch(formatTime(time));
        },
      },
      working_hours: {
        header: "Working Hours",
        accessorKey: "working_hours",
        sortable: true,
        cell: (record) => highlightMatch(record.working_hours),
      },
      action: {
        header: "Status",
        accessorKey: "action",
        sortable: true,
        cell: (record) => highlightMatch(record.action || "-"),
      },
      status: {
        header: "Approval",
        accessorKey: "status",
        sortable: false,
        cell: (record) => {
          const currentStatus =
            selectedStatuses[record.id] !== undefined
              ? selectedStatuses[record.id]
              : record.status.code;

          const actionValue = record.action || "";
          let dropdownEnabled = false;
          if (role === pm) {
            if (actionValue === Submitted || actionValue === AppliedForLeave) {
              dropdownEnabled = true;
            }
          } else if (role === ops) {
            if (actionValue === approvedByPm) dropdownEnabled = true;
          } else if (role === hr) {
            if (actionValue === approvedByOps) dropdownEnabled = true;
          } else if (role === admin) {
            if (
              actionValue === approvedByOps ||
              actionValue === approvedByPm ||
              actionValue === ApprovedByHR ||
              actionValue === Submitted ||
              actionValue === AppliedForLeave
            ) {
              dropdownEnabled = true;
            }
          }

          const handleCustomStatusSelect = (
            statusCode: number,
            statusName: string
          ) => {
            if (statusCode === 0 || statusName === "Submitted") return;
            onStatusSelect(record, statusCode, statusName);
          };

          return (
            <CustomStatusSelect
              record={record}
              currentStatus={currentStatus}
              dropdownEnabled={dropdownEnabled}
              statusOptions={statusOptions}
              getStatusDisplay={getStatusDisplay}
              getStatusClasses={getStatusClasses}
              isStatusDisabled={isStatusDisabled}
              onStatusSelect={handleCustomStatusSelect}
            />
          );
        },
      },
    };

    const selected = selectedColumns
      .map((key) => columnMap[key])
      .filter(Boolean);

    const actionColumn: Column<AttendanceRow> = {
      header: "Action",
      accessorKey: "menu",
      sortable: false,
      cell: (record) => (
        <div
          className="relative inline-block action-menu"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleActionDropdown(record.id);
            }}
            className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 border border-gray-300 rounded-[3px] hover:bg-gray-100"
            title="View | Edit"
          >
            <MoreHorizontal className="w-3 h-3 rotate-90" />
          </button>

          {openActionDropdownId === record.id && !showStatusCard && (
            <div className="absolute top-full mt-1 w-26 bg-white rounded-md shadow-lg border text-[#5C5C5C] z-50">
              <div className="flex flex-col">
                <button
                  onClick={(e) => handleView(record, e)}
                  className="w-full flex items-center text-left px-2 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                >
                  <div className="mt-2">
                    <ViewIcon />
                  </div>
                  <div className="-ml-1">View</div>
                </button>

                {(() => {
                  const actionValue = record.action || "";
                  let showEdit = false;

                  if (role === pm) {
                    showEdit = false;
                  } else if (role === ops) {
                    if (
                      actionValue === approvedByPm ||
                      actionValue === approvedByOps
                    ) {
                      showEdit = true;
                    }
                  } else if (role === admin) {
                    if (
                      actionValue === approvedByOps ||
                      actionValue === ApprovedByHR ||
                      actionValue === approvedByAdmin ||
                      actionValue === Submitted ||
                      actionValue === approvedByPm ||
                      actionValue === AppliedForLeave
                    ) {
                      showEdit = true;
                    }
                  } else if (role === hr) {
                    if (
                      actionValue === approvedByOps ||
                      actionValue === ApprovedByHR
                    ) {
                      showEdit = true;
                    }
                  }

                  return (
                    showEdit && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(record);
                        }}
                        className="w-full flex gap-2 items-center text-left px-2 py-1 text-xs 2xl:text-sm text-[#5C5C5C] hover:bg-gray-100"
                      >
                        <div className="-mt-1">
                          <EditIcon />
                        </div>
                        <div>Edit</div>
                      </button>
                    )
                  );
                })()}
              </div>
            </div>
          )}

          {showStatusCard && openActionDropdownId === record.id && (
            <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-1 z-50">
              <StatusCard
                data={{
                  employee_remarks: record.employee_remarks,
                  logs: record?.logs,
                  action: record.action,
                  employee_name: record.employee_name,
                  date: record.date,
                }}
                onClose={() => {
                  setShowStatusCard(false);
                  setOpenActionDropdownId(null);
                }}
              />
            </div>
          )}
        </div>
      ),
    };

    return [...selected, actionColumn];
  }, [
    selectedColumns,
    searchQuery,
    selectedStatuses,
    role,
    statusOptions,
    getStatusDisplay,
    getStatusClasses,
    isStatusDisabled,
    openActionDropdownId,
    showStatusCard,
  ]);

  return { columns };
};
