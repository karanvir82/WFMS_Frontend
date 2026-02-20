"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  ApprovedByHR,
  admin,
  AppliedForLeave,
  approvedByOps,
  approvedByPm,
  hr,
  ops,
  pm,
  Submitted,
} from "@/utils/constants";
import { useApproveAttendance } from "@/hooks/useAttendanceInfo";
import type {
  AttendanceApprovalHookResult,
} from "@/features/attendance/details/types/AttendanceDetail.types";
import type { AuthSessionStatus, AuthUserInfo } from "@/hooks/useAuthSession";

export interface UseAttendanceApprovalOptions {
  attendanceLogs?: any;
  users?: any;
  selectedDate?: string | null;
  sessionStatus: AuthSessionStatus;
  userInfo: AuthUserInfo;
  role?: string | null;
}

export const useAttendanceApproval = ({
  attendanceLogs,
  users,
  selectedDate,
  sessionStatus,
  userInfo,
  role,
}: UseAttendanceApprovalOptions): AttendanceApprovalHookResult => {
  const queryClient = useQueryClient();
  const resolvedRole = role ?? userInfo?.role;

  const { mutate: approveAttendanceMutation, isPending: isApprovalPending } =
    useApproveAttendance({
      onSuccess: async (data) => {
        if (data.success && data.code === 200) {
          toast.success("Attendance status updated successfully");
          queryClient.invalidateQueries({
            queryKey: ["workSites"],
          });
          queryClient.invalidateQueries({
            queryKey: ["workSiteProgress"],
          });
          setApprovalModalOpen(false);
          setApprovalRemarks("");
        } else {
          toast.error(data.message || "Failed to update attendance status");
        }
      },
      onError: (error) => {
        toast.error(error.message || "Error updating attendance status");
        setApprovalModalOpen(false);
      },
    });

  const approvalOptions = [
    "Present",
    "Absent",
    "Leave",
    "Idle",
    "Week Off",
    "Holiday",
  ];

  const getStatusName = (statusCode: number): string => {
    const statusMap: { [key: number]: string } = {
      0: "Submitted",
      1: "Present",
      2: "Absent",
      3: "Leave",
      4: "Idle",
      6: "Week Off",
      5: "Holiday",
      7: "Absent_NA",
      8: "Incomplete",
    };
    return statusMap[statusCode] || "Submitted";
  };

  const getStatusCode = (statusName: string): number => {
    const statusMap: { [key: string]: number } = {
      Submitted: 0,
      Present: 1,
      Absent: 2,
      Leave: 3,
      Idle: 4,
      "Week Off": 6,
      Holiday: 5,
      Absent_NA: 7,
      Incomplete: 8,
    };
    return statusMap[statusName] || 0;
  };

  const getStatusClasses = (statusCode: number): string => {
    const classMap: { [key: number]: string } = {
      0: "text-gray-600 border border-gray-300",
      1: "text-[#48952A] border border-[#48952A]",
      2: "text-[#FF4646] border border-[#FF4646]",
      3: "text-[#E9AC12] border border-[#E9AC12]",
      4: "text-[#E9AC12] border border-[#E9AC12]",
      6: "text-gray-600 border border-gray-300",
      5: "text-[#E9AC12] border border-[#E9AC12]",
      7: "text-[#FF4646] border border-[#FF4646]",
      8: "text-[#E9AC12] border border-[#E9AC12]",
    };
    return classMap[statusCode] || "text-gray-600 border border-gray-300";
  };

  const getApprovalStyles = (status: string) => {
    switch (status) {
      case "Submitted":
        return "bg-gray-600 hover:bg-gray-700";
      case "Present":
        return "bg-[#4BAF47] hover:bg-[#3d9139]";
      case "Absent":
        return "bg-[#E74242] hover:bg-[#d63030]";
      case "Leave":
        return "bg-[#FFA000] hover:bg-[#e69000]";
      case "Idle":
        return "bg-[#FFA000] hover:bg-[#e69000]";
      case "Week Off":
        return "bg-[#6c757d] hover:bg-[#5a6268]";
      case "Holiday":
        return "bg-[#6f42c1] hover:bg-[#5a32a3]";
      case "Absent_NA":
        return "bg-[#E74242] hover:bg-[#d63030]";
      case "Incomplete":
        return "bg-[#FFA000] hover:bg-[#e69000]";
      default:
        return "bg-gray-600 hover:bg-gray-700";
    }
  };

  const approvalStatusFromParams = attendanceLogs?.status?.code || "";
  const actionFromParams = attendanceLogs?.action || "";
  const recordIdFromParams = String(users?.attendance_id || "");

  const [approvalDropdownOpen, setApprovalDropdownOpen] = useState(false);
  const [approvalSelected, setApprovalSelected] = useState("Submitted");
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalSelectedStatusName, setApprovalSelectedStatusName] =
    useState("");
  const [approvalRemarks, setApprovalRemarks] = useState("");

  useEffect(() => {
    if (approvalStatusFromParams) {
      let statusCode: number;

      if (typeof approvalStatusFromParams === "number") {
        statusCode = approvalStatusFromParams;
      } else if (typeof approvalStatusFromParams === "string") {
        statusCode = parseInt(approvalStatusFromParams, 10);
        if (isNaN(statusCode)) {
          statusCode = 0;
        }
      } else {
        statusCode = 0;
      }

      const statusName = getStatusName(statusCode);
      setApprovalSelected(statusName);
    }
  }, [approvalStatusFromParams]);

  const shouldEnableDropdown = (): boolean => {
    if (!resolvedRole || !actionFromParams) return false;

    const action = actionFromParams || "";

    if (resolvedRole === pm) {
      return (
        action === Submitted ||
        action === "Submitted" ||
        action === AppliedForLeave
      );
    }

    if (resolvedRole === ops) {
      return action === approvedByPm;
    }

    if (resolvedRole === hr) {
      return action === approvedByOps;
    }

    if (resolvedRole === admin) {
      return (
        action === "Submitted" ||
        action === Submitted ||
        action === approvedByPm ||
        action === approvedByOps ||
        action === ApprovedByHR ||
        action === AppliedForLeave
      );
    }

    return false;
  };

  const isApprovalDropdownEnabled = shouldEnableDropdown();

  const handleApprovalToggle = () => {
    if (!isApprovalDropdownEnabled) return;
    setApprovalDropdownOpen((prev) => !prev);
  };

  const handleApprovalStatusSelect = (statusName: string) => {
    if (sessionStatus !== "authenticated") {
      toast.error("Please wait or log in.");
      return;
    }

    if (!isApprovalDropdownEnabled) {
      toast.error("You don't have permission to update this attendance status");
      return;
    }

    setApprovalSelectedStatusName(statusName);
    setApprovalModalOpen(true);
    setApprovalDropdownOpen(false);
  };

  const handleApprovalModalSubmit = () => {
    if (!approvalSelectedStatusName) return;

    const statusCode = getStatusCode(approvalSelectedStatusName);

    let finalAttendanceId: number | null = null;

    if (recordIdFromParams) {
      const parsedId = parseInt(recordIdFromParams, 10);
      if (!isNaN(parsedId) && parsedId > 0) {
        finalAttendanceId = parsedId;
      }
    }

    if (!finalAttendanceId) {
      toast.error("Cannot update attendance - attendance ID not found in URL");
      return;
    }

    approveAttendanceMutation({
      attendanceId: finalAttendanceId,
      status: statusCode,
      remarks: approvalRemarks.trim(),
    });
  };

  const handleApprovalModalCancel = () => {
    setApprovalModalOpen(false);
    setApprovalRemarks("");
  };

  return {
    approvalDropdown: {
      isOpen: approvalDropdownOpen,
      selected: approvalSelected,
      options: approvalOptions,
      isEnabled: isApprovalDropdownEnabled,
      selectedClassName: getApprovalStyles(approvalSelected),
      onToggle: handleApprovalToggle,
      onSelect: handleApprovalStatusSelect,
      isModalOpen: approvalModalOpen,
      selectedStatusName: approvalSelectedStatusName,
      selectedStatusClassName: getStatusClasses(
        getStatusCode(approvalSelectedStatusName)
      ),
      remarks: approvalRemarks,
      onRemarksChange: setApprovalRemarks,
      onSubmit: handleApprovalModalSubmit,
      onCancel: handleApprovalModalCancel,
      isSubmitting: isApprovalPending,
      userName: users?.name || "Unknown User",
      selectedDate: selectedDate || "",
    },
  };
};
