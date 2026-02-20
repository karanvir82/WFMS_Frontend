import { useRef, useState, type MouseEvent } from "react";
import { toast } from "sonner";

import { useDisburseClaim } from "@/hooks/useDisbursementList";
import { getDisbursementList } from "@/lib/api/disbursement/disbursementApi";
import type {
  DisbursementRecord,
  DisbursementParams,
  RowInputState,
} from "../types/disbursement.types";
import { exportDisbursementRecords } from "../utils/disbursement.helpers";

export const useDisbursementActions = () => {
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [popupData, setPopupData] = useState<{
    record: DisbursementRecord | null;
    pos: { top: number; left: number };
  }>({ record: null, pos: { top: 0, left: 0 } });
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const { mutate: payClaim, isPending: isPaying } = useDisburseClaim();
  const inputRefs = useRef<Record<number, RowInputState>>({});

  const handleInputChange = (
    id: number,
    field: keyof RowInputState,
    value: string
  ) => {
    if (!inputRefs.current[id]) {
      inputRefs.current[id] = { amount: "", remarks: "" };
    }
    inputRefs.current[id][field] = value;
  };

  const handleAmountClick = (
    record: DisbursementRecord,
    event: MouseEvent<Element>
  ) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    setPopupData({
      record,
      pos: { top: rect.bottom + 5, left: rect.left },
    });
    setIsPopupOpen(true);
  };

  const handlePayClick = (record: DisbursementRecord) => {
    const inputs = inputRefs.current[record.id];
    const amountVal = inputs?.amount ? parseFloat(inputs.amount) : 0;

    if (!amountVal || amountVal <= 0) {
      toast.error("Please enter a valid disbursement amount greater than 0.");
      return;
    }

    if (amountVal + record.paid_so_far > record.total_amount) {
      toast.error(
        `Disbursement exceeds total amount. You can disburse up to Rs ${
          record.total_amount - record.paid_so_far
        }.`
      );
      return;
    }

    const payload = {
      amount_disbursed: amountVal,
      remarks: inputs?.remarks || record.remarks || "",
    };

    payClaim({ id: record.id, payload });
  };

  const handleExportClick = () => {
    setIsExportModalOpen(true);
  };

  const handleConfirmExport = async ({
    from_date,
    to_date,
    file_type,
  }: {
    from_date: string;
    to_date: string;
    file_type: "csv" | "xls";
  }) => {
    try {
      const params: DisbursementParams = {
        from_date,
        to_date,
        is_export: true,
      };

      const response = await getDisbursementList(params);
      const records = response?.data?.records || [];

      if (!records.length) {
        toast.error("No data found");
        return;
      }

      exportDisbursementRecords({
        records,
        fileType: file_type,
        fileNameBase: `disbursement_${from_date}_to_${to_date}`,
      });

      toast.success("Exported successfully");
      setIsExportModalOpen(false);
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Export failed");
    }
  };

  return {
    showColumnModal,
    setShowColumnModal,
    popupData,
    isPopupOpen,
    setIsPopupOpen,
    isExportModalOpen,
    setIsExportModalOpen,
    isPaying,
    handleInputChange,
    handleAmountClick,
    handlePayClick,
    handleExportClick,
    handleConfirmExport,
  };
};
