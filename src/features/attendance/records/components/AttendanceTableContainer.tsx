"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  useApprovalStatuses,
  useApproveAttendance,
  useAttendance,
} from "@/hooks/useAttendanceInfo";
import Filter from "@/components/common/Filter";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import Pagination from "@/components/TableComponent/pagination";
import AttendanceTable from "@/features/attendance/records/components/AttendanceTable";
import UpdateAttendanceStatusModal from "@/features/attendance/records/components/UpdateAttendanceStatusModal";
import { useAttendanceStatusHelpers } from "@/features/attendance/records/hooks/useAttendanceStatusHelpers";
import { useAttendanceContext } from "@/components/Admin/context/AttendanceContext";
import { attendanceColumnConfigs } from "@/features/attendance/records/constants/attendance.constants";
import type {
  AttendanceTableContainerProps,
  ApprovalStatus,
  AttendanceRecord,
  SortDirection,
  SortField,
  StatusOption,
} from "@/features/attendance/records/types/attendance.types";

const AttendanceTableContainer: React.FC<AttendanceTableContainerProps> = ({
  canView,
  canApprove,
  hasFullAccess,
  role,
}) => {
  const router = useRouter();
  const [filters, setFilters] = useState<{
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }>({});
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null
  );
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [approvalStatuses, setApprovalStatuses] = useState<ApprovalStatus[]>([]);

  const {
    currentPage,
    pageSize,
    selectedYear,
    selectedMonth,
    selectedColumns,
    sortField,
    sortDirection,
    searchQuery,
    selectedStatuses,
    remarks,
    setCurrentPage,
    setPageSize,
    setSelectedColumns,
    setSortField,
    setSortDirection,
    setSearchQuery,
    setSelectedStatuses,
    setRemarks,
    selectedRowId,
    setSelectedRowId,
    setAttendanceRecords,
    setRefetchAttendance,
  } = useAttendanceContext();

  const handleFilterChange = useCallback(
    (newFilters: {
      date_filter?: string;
      from_date?: string;
      to_date?: string;
      keyword?: string;
    }) => {
      if (
        Object.keys(newFilters).length === 0 ||
        Object.values(newFilters).every((v) => !v)
      ) {
        setFilters({});
        setCurrentPage(1);
        return;
      }

      setFilters((prev) => ({
        ...prev,
        ...newFilters,
      }));
      setCurrentPage(1);
    },
    [setCurrentPage]
  );

  const { data: approvalStatusesData } = useApprovalStatuses();

  useEffect(() => {
    if (approvalStatusesData?.data) {
      setApprovalStatuses(approvalStatusesData.data);
    }
  }, [approvalStatusesData]);

  const {
    getStatusDisplay,
    getStatusClasses,
    getStatusOptions,
    getStatusCodeFromName,
  } = useAttendanceStatusHelpers(approvalStatuses);

  const statusOptions = useMemo<StatusOption[]>(
    () => getStatusOptions(),
    [getStatusOptions]
  );

  const isStatusDisabled = (
    currentStatusCode: number,
    optionStatusCode: number,
    record: AttendanceRecord
  ): boolean => {
    if (optionStatusCode === 0) return true;
    return false;
  };

  const {
    data: attendanceData = {
      records: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 0,
      pageSize: 20,
    },
    refetch,
    isLoading: isAttendanceloading,
  } = useAttendance(selectedYear, selectedMonth + 1, {
    page: currentPage,
    page_size: pageSize,
    fetchAll: false,
    date_filter: filters.date_filter,
    from_date: filters.from_date,
    to_date: filters.to_date,
    keyword: filters.keyword,
  });

  useEffect(() => {
    setAttendanceRecords(attendanceData.records || []);
  }, [attendanceData.records, setAttendanceRecords]);

  useEffect(() => {
    setRefetchAttendance(refetch);
  }, [refetch, setRefetchAttendance]);

  const { records: attendanceRecords, totalCount, totalPages } = attendanceData;

  const handleRowClick = (
    employeeId: number,
    date: string,
    recordId: number,
    action?: string,
    approvalStatus?: number
  ) => {
    if (!canView && !hasFullAccess) {
      toast.error("You don't have permission to view attendance details");
      return;
    }

    setSelectedRowId(recordId);

    const params = new URLSearchParams();
    params.set("date", date);

    if (recordId) {
      params.set("id", recordId.toString());
    }
    params.set("tab", "type");

    router.push(`/admin/attendance/${employeeId}?${params.toString()}`);
  };

  const handleStatusChange = (attendanceId: number, statusCode: number) => {
    if (!canApprove && !hasFullAccess) {
      toast.error("You don't have permission to update attendance status");
      return;
    }
    const updatedStatuses = { ...selectedStatuses, [attendanceId]: statusCode };
    setSelectedStatuses(updatedStatuses);
  };

  const handleRemarkChange = (attendanceId: number, remark: string) => {
    const updatedRemarks = { ...remarks, [attendanceId]: remark };
    setRemarks(updatedRemarks);
  };

  useEffect(() => {
    if (attendanceRecords && attendanceRecords.length > 0) {
      const initialStatuses: Record<number, number> = {};
      attendanceRecords.forEach((record) => {
        initialStatuses[record.id] = record.status.code;
      });
      setSelectedStatuses(initialStatuses);
    }
  }, [attendanceRecords, setSelectedStatuses]);

  const handleSort = useCallback(
    (field: SortField) => {
      const newDirection: SortDirection =
        sortField === field && sortDirection === "asc" ? "desc" : "asc";
      setSortField(field);
      setSortDirection(newDirection);
    },
    [sortField, sortDirection, setSortField, setSortDirection]
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
  };

  const handleEdit = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setSelectedStatus(getStatusDisplay(record.status.code));
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleStatusSelect = (
    record: AttendanceRecord,
    statusCode: number,
    statusName: string
  ) => {
    handleStatusChange(record.id, statusCode);
    setSelectedRecord(record);
    setSelectedStatus(statusName);
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const { mutate: approveAttendanceMutation } = useApproveAttendance({
    onSuccess: async (data) => {
      if (data.success && data.code === 200) {
        toast.success("Attendance approved successfully");
        await refetch();
      } else {
        toast.error(data.message || "Failed to approve attendance");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error approving attendance");
    },
  });

  const handleModalSubmit = async () => {
    if (!selectedRecord || !selectedStatus) return;
    try {
      const statusObj = statusOptions.find((s) => s.name === selectedStatus);

      if (!statusObj) {
        toast.error("Invalid status selected");
        return;
      }

      const statusCode = statusObj.code;

      handleStatusChange(selectedRecord.id, statusCode);

      if (!canApprove && !hasFullAccess) {
        toast.error("You don't have permission to approve attendance");
        return;
      }

      const remark = remarks[selectedRecord.id] || "";

      approveAttendanceMutation({
        attendanceId: selectedRecord.id,
        status: statusCode,
        remarks: remark,
      });

      setIsModalOpen(false);
      setSelectedRecord(null);
      setSelectedStatus("");
      setIsEditMode(false);
      const updatedRemarks = { ...remarks };
      delete updatedRemarks[selectedRecord.id];
      setRemarks(updatedRemarks);
    } catch (err) {
      console.error("Error updating attendance:", err);
    }
  };

  const columnConfigs = attendanceColumnConfigs;

  return (
    <>
      <div className="mb-2">
        <Filter onFilterChange={handleFilterChange} showKeyword={false} showAddFilter={false} />
      </div>

      <AttendanceTable
        records={attendanceRecords}
        isLoading={isAttendanceloading}
        selectedColumns={selectedColumns as SortField[]}
        selectedStatuses={selectedStatuses}
        selectedRowId={selectedRowId}
        searchQuery={searchQuery}
        sortField={sortField as SortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        onRowClick={handleRowClick}
        setSelectedRowId={setSelectedRowId}
        role={role}
        statusOptions={statusOptions}
        getStatusDisplay={getStatusDisplay}
        getStatusClasses={getStatusClasses}
        isStatusDisabled={isStatusDisabled}
        onStatusSelect={handleStatusSelect}
        onEdit={handleEdit}
        onCustomizeColumns={() => setShowColumnModal(true)}
      />

      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={() => setShowColumnModal(false)}
        columns={columnConfigs}
        selectedColumns={selectedColumns}
        onSave={(newColumns) => setSelectedColumns(newColumns as SortField[])}
      />

      <UpdateAttendanceStatusModal
        isOpen={isModalOpen}
        isEditMode={isEditMode}
        selectedRecord={selectedRecord}
        selectedStatus={selectedStatus}
        statusOptions={statusOptions}
        getStatusCodeFromName={getStatusCodeFromName}
        getStatusClasses={getStatusClasses}
        getStatusDisplay={getStatusDisplay}
        isStatusDisabled={isStatusDisabled}
        onStatusSelect={(_, statusName) => {
          setSelectedStatus(statusName);
        }}
        remarks={remarks}
        onRemarkChange={handleRemarkChange}
        onSubmit={handleModalSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedRecord(null);
          setSelectedStatus("");
          if (selectedRecord) {
            handleStatusChange(selectedRecord.id, selectedRecord.status.code);
          }
          setIsEditMode(false);
        }}
      />

      {!isAttendanceloading && canView && attendanceRecords.length > 0 && (
        <div className="border border-t-0 border-[#f1f1f1]">
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={pageSize}
            totalPages={totalPages}
            isLoading={isAttendanceloading} 
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      )}
    </>
  );
};

export default AttendanceTableContainer;
