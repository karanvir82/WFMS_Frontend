"use client";

import React from "react";

import SlideInForm from "@/shared/sideform/components/SlideInForm";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { EditClaimModal } from "@/components/Admin/Reimbursement/components/ReimbursmentEditClaim";
import { ViewClaimModal } from "@/components/Admin/Reimbursement/components/ReimbursmentViewClaim";
import type { ReimbursementModalsProps } from "../types/reimbursement.types";
import ReimbursementForm from "./ReimbursementForm";

const ReimbursementModals: React.FC<ReimbursementModalsProps> = ({
  isSideFormOpen,
  onCloseForm,
  expenseType,
  setExpenseType,
  formKey,
  showColumnModal,
  onCloseColumnModal,
  columns,
  selectedColumns,
  onSaveColumns,
  isEditModalOpen,
  onCloseEditModal,
  isViewModalOpen,
  onCloseViewModal,
  selectedRecord,
  modalPosition,
}) => {
  return (
    <>
      <SlideInForm
        open={isSideFormOpen}
        onClose={onCloseForm}
        title={
          expenseType === "LOCAL"
            ? "Create Claim > Local"
            : expenseType === "OUTSTATION"
              ? "Create Claim > Outstation"
              : "Create Claim"
        }
        onSubmit={onCloseForm}
        onTitleClick={() => setExpenseType(null)}
        hideFooter
      >
        <ReimbursementForm
          key={formKey}
          expenseType={expenseType}
          setExpenseType={setExpenseType}
          onCancel={onCloseForm}
          onSubmit={onCloseForm}
        />
      </SlideInForm>

      <CustomizeColumnsModal
        isOpen={showColumnModal}
        onClose={onCloseColumnModal}
        columns={columns}
        selectedColumns={selectedColumns}
        onSave={onSaveColumns}
        title="Customize Columns"
      />

      <EditClaimModal
        isOpen={isEditModalOpen}
        onClose={onCloseEditModal}
        data={selectedRecord}
      />

      <ViewClaimModal
        isOpen={isViewModalOpen}
        onClose={onCloseViewModal}
        data={selectedRecord}
        position={modalPosition}
      />
    </>
  );
};

export default ReimbursementModals;
