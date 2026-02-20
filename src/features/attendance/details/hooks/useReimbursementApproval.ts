"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { reimbursementColumns } from "@/components/Admin/AttendanceDetails/WorkDetailComponent/ReburismedntColumn";
import {
  mapClaimsToRows,
  ReimbursementRow,
  TravelLogData,
} from "@/types/Reburisment";
import type { ApproveClaimsPayload } from "@/types/reburisment_workDetail";
import {
  useClaimApprove,
  useClaimsBySite,
} from "@/hooks/useReburismentWorkDetail";
import { hasTravelLogChanges } from "@/features/attendance/details/utils/AttendanceDetailHelper";
import type { ReimbursementApprovalHookResult } from "@/features/attendance/details/types/AttendanceDetail.types";

interface UseReimbursementApprovalOptions {
  selectedSiteId: number | null;
  workSites: any[];
  isPM: boolean;
  isDH: boolean;
}

export const useReimbursementApproval = ({
  selectedSiteId,
  workSites,
  isPM,
  isDH,
}: UseReimbursementApprovalOptions): ReimbursementApprovalHookResult => {
  const [expandedTravelRows, setExpandedTravelRows] = useState<Set<number>>(
    new Set()
  );

  const handleExpandTravel = (rowIndex: number) => {
    setExpandedTravelRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(rowIndex)) {
        newSet.delete(rowIndex);
      } else {
        newSet.add(rowIndex);
      }
      return newSet;
    });
  };

  const columns = useMemo(
    () => reimbursementColumns(isPM, isDH, expandedTravelRows, handleExpandTravel),
    [isPM, isDH, expandedTravelRows]
  );

  const { data: claimsData, isLoading: reimbursementLoading } = useClaimsBySite(
    selectedSiteId ?? workSites[0]?.site?.id
  );

  const [originalData, setOriginalData] = useState<ReimbursementRow[]>([]);
  const [tableData, setTableData] = useState<ReimbursementRow[]>([]);

  useEffect(() => {
    if (claimsData) {
      const mapped = mapClaimsToRows(claimsData);
      setOriginalData(mapped);
      setTableData(mapped);
    }
  }, [claimsData]);

  const approveMutation = useClaimApprove();

  const handleReimbursementSubmit = () => {
    const allRows = tableData.map((row, index) => {
      const original = originalData[index];

      const isChanged =
        (isPM &&
          (row.pmApprovedAmount !== original.pmApprovedAmount ||
            row.pmRemarks !== original.pmRemarks)) ||
        (isDH &&
          (row.dhApprovedAmount !== original.dhApprovedAmount ||
            row.dhRemarks !== original.dhRemarks)) ||
        hasTravelLogChanges(row.travelLogs, original.travelLogs);

      if (isChanged) {
        return row;
      }

      return {
        ...row,
        pmApprovedAmount: isPM
          ? original.pmApprovedAmount
          : row.pmApprovedAmount,
        pmRemarks: isPM ? original.pmRemarks : row.pmRemarks,
        dhApprovedAmount: isDH
          ? original.dhApprovedAmount
          : row.dhApprovedAmount,
        dhRemarks: isDH ? original.dhRemarks : row.dhRemarks,
      };
    });

    if (allRows.length === 0) {
      toast.info("No data to submit");
      return;
    }

    const invalidRow = allRows.find((row) => {
      if (row.travelLogs?.length) {
        return row.travelLogs.some((log: TravelLogData) => {
          const approved = isPM ? log.pmApprovedAmount : log.dhApprovedAmount;

          if (approved != null) {
            return approved > log.amount || approved < 0;
          }
          return false;
        });
      }

      const approved = isPM ? row.pmApprovedAmount : row.dhApprovedAmount;

      if (approved != null) {
        return approved > row.amount || approved < 0;
      }

      return false;
    });

    if (invalidRow) {
      const fieldName = isPM ? "PM Approved Amount" : "DH Approved Amount";
      toast.info(
        `${fieldName} cannot be greater than claimed amount and cannot be less than 0`
      );
      return;
    }

    const rowsByClaimId = allRows.reduce(
      (acc, row) => {
        const claimId = row.claimId;
        if (!acc[claimId]) {
          acc[claimId] = [];
        }
        acc[claimId].push(row);
        return acc;
      },
      {} as Record<number, typeof allRows>
    );

    const payload: ApproveClaimsPayload = {
      claims: Object.entries(rowsByClaimId).map(([claimId, rows]) => ({
        claim_id: parseInt(claimId),
        expenses: rows.flatMap((row) => {
          if (row.travelLogs?.length) {
            return row.travelLogs.map((log) => ({
              expense_id: log.expense_id,
              amount: isPM ? log.pmApprovedAmount || 0 : log.dhApprovedAmount || 0,
              remarks: isPM ? log.pmRemarks || "" : log.dhRemarks || "",
            }));
          }

          return [
            {
              expense_id: row.expenseId,
              amount: isPM ? row.pmApprovedAmount || 0 : row.dhApprovedAmount || 0,
              remarks: isPM ? row.pmRemarks || "" : row.dhRemarks || "",
            },
          ];
        }),
      })),
    };

    approveMutation.mutate(payload);
  };

  const handleReimbursementCancel = () => {
    setTableData(originalData);
  };

  const isDirty = useMemo(() => {
    if (originalData.length !== tableData.length) return true;

    return tableData.some((row, index) => {
      const original = originalData[index];

      const topLevelChanged =
        row.pmApprovedAmount !== original.pmApprovedAmount ||
        row.pmRemarks !== original.pmRemarks ||
        row.dhApprovedAmount !== original.dhApprovedAmount ||
        row.dhRemarks !== original.dhRemarks;

      const isTravel =
        row.expenseType?.toLowerCase() === "travel" ||
        row.expenseType?.toLowerCase() === "travelling";

      if (isTravel) {
        const travelLogsChanged = hasTravelLogChanges(
          row.travelLogs || [],
          original.travelLogs || []
        );
        return topLevelChanged || travelLogsChanged;
      }

      return topLevelChanged;
    });
  }, [tableData, originalData]);

  return {
    columns,
    tableData,
    setTableData,
    reimbursementLoading,
    isDirty,
    handleReimbursementSubmit,
    handleReimbursementCancel,
    reimbursementSubmitting: approveMutation.isPending,
  };
};
