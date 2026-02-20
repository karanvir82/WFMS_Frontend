"use client";

import React from "react";

import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import ExportModal from "@/shared/export/components/ExportModal";
import type { DisbursementModalsProps } from "../types/disbursement.types";

const DisbursementModals: React.FC<DisbursementModalsProps> = ({
  isExportModalOpen,
  onCloseExportModal,
  onConfirmExport,
  isColumnModalOpen,
  onCloseColumnModal,
  columns,
  selectedColumns,
  onSaveColumns,
}) => {
  return (
    <>
      <ExportModal
        open={isExportModalOpen}
        onClose={onCloseExportModal}
        onConfirm={onConfirmExport}
      />

      <CustomizeColumnsModal
        isOpen={isColumnModalOpen}
        onClose={onCloseColumnModal}
        columns={columns}
        selectedColumns={selectedColumns}
        onSave={onSaveColumns}
        title="Customize Columns"
      />
    </>
  );
};

export default DisbursementModals;
