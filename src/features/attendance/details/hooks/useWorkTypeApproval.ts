"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useWorkApprove, useWorkSiteProgressByEmployeeAndDate } from "@/hooks/useAttendanceDetail";
import { buildHistory } from "@/features/attendance/details/utils/AttendanceDetailHelper";

interface UseWorkTypeApprovalOptions {
  employeeId: number;
  selectedId: number | null;
  formattedDate: string;
  workSites: any[];
  isPM: boolean;
  isDH: boolean;
  isHR: boolean;
}

export const useWorkTypeApproval = ({
  employeeId,
  selectedId,
  formattedDate,
  workSites,
  isPM,
  isDH,
  isHR,
}: UseWorkTypeApprovalOptions) => {
  const queryClient = useQueryClient();

  const { data: workSiteProgressData } = useWorkSiteProgressByEmployeeAndDate(
    selectedId ?? workSites[0]?.id,
    employeeId,
    formattedDate
  );

  const approvalStatusMap =
    workSiteProgressData?.data?.approval_status || {
      0: "PENDING",
      1: "APPROVED",
      2: "REJECTED",
      3: "COMPLETED",
    };

  const workTypes = workSiteProgressData?.data?.work_type || [];

  const [checkedRows, setCheckedRows] = useState<number[]>([]);
  const [typeStatuses, setTypeStatuses] = useState<Record<number, 1 | 2>>({});
  const [typeRemarks, setTypeRemarks] = useState<Record<number, string>>({});
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(
    null
  );
  const [isActionLoading, setIsActionLoading] = useState(false);

  const { mutate: approveWork } = useWorkApprove({
    onSuccess: (res: any) => {
      setIsActionLoading(false);

      let isApproved: boolean | undefined;

      if (Array.isArray(res?.data)) {
        isApproved = res?.data[0]?.status === 1;
      } else {
        isApproved = res?.data?.status === 1;
      }

      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["workSites"] });
      setIsBatchMode(false);
      setIsActionLoading(false);
      setActionType(null);
      setCheckedRows([]);
      setTypeStatuses((prev) => ({ ...prev }));

      if (!isApproved) {
        setActionType("reject");
      }
    },
    onError: (err: any) => {
      setIsActionLoading(false);
      toast.error(err.message || "Failed to process the request.");
      setIsBatchMode(false);
    },
  });

  const handleTypeStatusChange = (typeId: number, status: 1 | 2) => {
    if (isActionLoading || isBatchMode) return;
    if (!selectedId || !employeeId) {
      toast.error("Missing work site or employee ID.");
      return;
    }

    const remarks = typeRemarks[typeId]?.trim();

    setTypeStatuses((prev) => ({ ...prev, [typeId]: status }));

    approveWork([
      {
        work_site_id: selectedId,
        employee_id: employeeId,
        status: status,
        remarks: remarks,
        type_id: typeId,
      },
    ]);
  };

  const handleTypeRemarksChange = (typeId: number, remarks: string) => {
    setTypeRemarks((prev) => ({ ...prev, [typeId]: remarks }));
  };

  const handleHeaderCheck = (checked: boolean) => {
    if (checked) {
      const eligibleIds = workTypes
        .filter((typeData: any) => {
          const isWorkPending = typeData.status === null;

          if (isPM) {
            const pmStatus = typeData.pm?.status;
            return !(
              (pmStatus !== 0 && pmStatus !== undefined) || isWorkPending
            );
          }

          if (isDH) {
            const pmStatus = typeData.pm?.status;
            const dhStatus = typeData.ops?.status;
            return !(pmStatus === 0 || isWorkPending);
          }

          if (isHR) {
            return !isWorkPending;
          }

          return false;
        })
        .map((item: any) => item.id);

      setCheckedRows(eligibleIds);
    } else {
      setCheckedRows([]);
    }
  };

  const handleRowCheck = (id: number, checked: boolean) => {
    const typeData = workTypes.find((item: any) => item.id === id);

    if (!typeData) {
      return;
    }

    const isWorkPending = typeData.status === null;

    let isDisabled = false;

    if (isPM) {
      const pmStatus = typeData.pm?.status;
      isDisabled =
        (pmStatus !== 0 && pmStatus !== undefined) || isWorkPending;
    } else if (isDH) {
      const pmStatus = typeData.pm?.status;
      isDisabled = pmStatus === 0 || isWorkPending;
    } else if (isHR) {
      isDisabled = isWorkPending;
    }

    if (isDisabled) {
      toast.error(
        "This item cannot be selected (already processed or pending)."
      );
      return;
    }

    if (checked) {
      setCheckedRows((prev) => [...prev, id]);
    } else {
      setCheckedRows((prev) => prev.filter((rowId) => rowId !== id));
    }
  };

  const selectableIds = workTypes
    .filter((typeData: any) => {
      const isWorkPending = typeData.status === null;

      if (isPM) {
        const pmStatus = typeData.pm?.status;
        return !(
          (pmStatus !== 0 && pmStatus !== undefined) || isWorkPending
        );
      }

      if (isDH) {
        const pmStatus = typeData.pm?.status;
        const dhStatus = typeData.ops?.status;
        return !(
          (dhStatus !== 0 && dhStatus !== undefined) ||
          pmStatus === 0 ||
          isWorkPending
        );
      }

      if (isHR) {
        return !isWorkPending;
      }

      return false;
    })
    .map((item: any) => item.id);

  const isHeaderChecked =
    selectableIds.length > 0 &&
    selectableIds.every((id: number) => checkedRows.includes(id));

  const isHeaderDisabled = selectableIds.length === 0;

  const handleBatchAction = async (status: 1 | 2) => {
    setIsBatchMode(true);
    if (checkedRows.length === 0) {
      toast.error("Please select at least one row");
      return;
    }

    if (!selectedId || !employeeId) {
      toast.error("Missing work site or employee ID.");
      return;
    }

    if (!isHR) {
      const ineligibleRows = checkedRows.filter((typeId) => {
        const typeData = workTypes.find((item: any) => item.id === typeId);
        if (!typeData) return true;

        if (isPM) {
          const pmStatus = typeData.pm?.status;
          return (
            pmStatus !== 0 &&
            pmStatus !== undefined &&
            typeData.admin?.status !== 0
          );
        }

        if (isDH) {
          return typeData.admin?.status !== 0;
        }

        return true;
      });

      if (ineligibleRows.length > 0) {
        toast.error("Cannot process  already processed");
        setCheckedRows((prev) =>
          prev.filter((id) => !ineligibleRows.includes(id))
        );
        return;
      }
    }

    setIsActionLoading(true);
    setActionType(status === 1 ? "approve" : "reject");

    try {
      const batchRequests = checkedRows.map((typeId) => {
        const remarks = typeRemarks[typeId]?.trim();

        return {
          work_site_id: selectedId,
          employee_id: employeeId,
          status: status,
          remarks: remarks,
          type_id: typeId,
        };
      });

      await approveWork(batchRequests);

      checkedRows.forEach((typeId) => {
        setTypeStatuses((prev) => ({ ...prev, [typeId]: status }));
      });

      setCheckedRows([]);
    } catch (error) {
      toast.error("Failed to process some items");
    } finally {
      setIsActionLoading(false);
      setIsBatchMode(false);
    }
  };

  const typeRows = useMemo(() => {
    return workTypes.map((typeData: any, index: number) => {
      const pmStatus = typeData.pm?.status;
      const dhStatus = typeData.ops?.status;

      let showCheckbox = false;
      let isCheckboxDisabled = false;

      if (isPM) {
        showCheckbox = true;
        isCheckboxDisabled =
          (pmStatus !== 0 && pmStatus !== undefined) ||
          typeData.status === null ||
          typeData.admin?.status !== 0;
      } else if (isDH) {
        showCheckbox = true;
        isCheckboxDisabled =
          pmStatus === 0 ||
          typeData.status === null ||
          typeData.admin?.status !== 0;
      } else if (isHR) {
        showCheckbox = true;
        isCheckboxDisabled = typeData.status === null;
      }

      const showPmSlider =
        pmStatus === 0 &&
        isPM &&
        typeData.admin?.status === 0 &&
        typeData.status !== null;

      const showDhSlider =
        dhStatus === 0 &&
        isDH &&
        typeData.admin?.status === 0 &&
        pmStatus !== 0;

      return {
        id: typeData.id,
        index,
        name: typeData.name || "-",
        activities:
          typeData.activities
            ?.map((activity: any) => activity.name)
            .join(", ") || "-",
        statusCode: typeData.status?.code,
        employeeRemarks: typeData?.employee_remarks || "-",
        pmStatus,
        dhStatus,
        pmRemarks: typeData.pm?.remarks || "-",
        dhRemarks: typeData.ops?.remarks || "-",
        showCheckbox,
        isCheckboxDisabled,
        showPmSlider,
        showDhSlider,
        pmSliderValue:
          typeStatuses[typeData.id] === 1
            ? true
            : typeStatuses[typeData.id] === 2
              ? false
              : null,
        dhSliderValue:
          typeStatuses[typeData.id] === 1
            ? true
            : typeStatuses[typeData.id] === 2
              ? false
              : null,
        history: buildHistory(typeData, approvalStatusMap),
      };
    });
  }, [workTypes, typeStatuses, approvalStatusMap, isPM, isDH, isHR]);

  const shouldDisableButtons = () => {
    if (isHR) {
      return false;
    }

    return false;
  };

  return {
    typeRows,
    checkedRows,
    isHeaderChecked,
    isHeaderDisabled,
    handleHeaderCheck,
    handleRowCheck,
    typeRemarks,
    handleTypeRemarksChange,
    handleTypeStatusChange,
    isActionLoading,
    actionType,
    handleBatchAction,
    shouldDisableButtons,
    isPM,
    isDH,
    isHR,
  };
};
