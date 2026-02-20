import { useRef, useState, type MouseEvent } from "react";
import type { ExpenseType } from "@/types/travelMode";

import { useClaimApprove } from "@/hooks/useReburismentWorkDetail";
import type {
  ReimbursementRecord,
  SelectedReimbursementRecord,
} from "../types/reimbursement.types";

interface UseReimbursementActionsOptions {
  router: { push: (url: string) => void };
}

export const useReimbursementActions = ({ router }: UseReimbursementActionsOptions) => {
  const [isSideFormOpen, setIsSideFormOpen] = useState(false);
  const [expenseType, setExpenseType] = useState<ExpenseType | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [showColumnModal, setShowColumnModal] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [modalPosition, setModalPosition] = useState<
    { top: number; right: number } | undefined
  >(undefined);
  const [selectedRecord, setSelectedRecord] = useState<SelectedReimbursementRecord | null>(null);

  const { mutate: approveClaim, isPending: isApproving } = useClaimApprove();
  const approvalInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleCloseForm = () => {
    setExpenseType(null);
    setFormKey((prev) => prev + 1);
    setIsSideFormOpen(false);
  };

  const handleView = (
    record: ReimbursementRecord,
    event: MouseEvent<Element>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setModalPosition({
      top: rect.bottom - 20,
      right: window.innerWidth - rect.right,
    });
    setSelectedRecord(record.original || record);
    setIsViewModalOpen(true);
  };

  const handleEdit = (record: ReimbursementRecord) => {
    setSelectedRecord(record.original || record);
    setIsEditModalOpen(true);
  };

  const handleRowClick = (record: ReimbursementRecord) => {
    const original = record.original;
    if (!original) return;

    const employeeId = original.employee?.employee_id;
    const siteId = original.sites?.[0]?.site_id;
    const date = original.date;

    if (!employeeId || !siteId || !date) return;

    const formattedDate = date.includes("T") ? date.split("T")[0] : date;

    const queryParams = new URLSearchParams({
      date: formattedDate,
      site_id: siteId.toString(),
      tab: "Reimbursement",
    });

    router.push(`/admin/attendance/${employeeId}?${queryParams.toString()}`);
  };

  const handleExpandedSubmit = (record: ReimbursementRecord) => {
    if (!record.sub_expenses) return;

    const expensesPayload = record.sub_expenses.map((sub) => {
      const inputRef = approvalInputRefs.current[`${record.id}_${sub.expense_id}`];

      const finalAmount = inputRef ? parseFloat(inputRef.value) : sub.approved_amount;

      return {
        expense_id: sub.expense_id,
        amount: isNaN(finalAmount ?? NaN) ? 0 : finalAmount ?? 0,
        remarks: "Approved via Quick Action",
      };
    });

    approveClaim({
      claims: [
        {
          claim_id: record.id,
          expenses: expensesPayload,
        },
      ],
    });
  };

  return {
    isSideFormOpen,
    setIsSideFormOpen,
    expenseType,
    setExpenseType,
    formKey,
    showColumnModal,
    setShowColumnModal,
    isEditModalOpen,
    setIsEditModalOpen,
    isViewModalOpen,
    setIsViewModalOpen,
    modalPosition,
    selectedRecord,
    setSelectedRecord,
    handleCloseForm,
    handleView,
    handleEdit,
    handleRowClick,
    handleExpandedSubmit,
    approvalInputRefs,
    isApproving,
  };
};
