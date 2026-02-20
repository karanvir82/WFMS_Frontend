"use client";

import React from "react";

import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import type { SummaryModalsProps } from "../types/summary.types";

const SummaryModals: React.FC<SummaryModalsProps> = ({
  isColumnModalOpen,
  onCloseColumnModal,
  columns,
  selectedColumns,
  onSaveColumns,
}) => {
  return (
    <CustomizeColumnsModal
      isOpen={isColumnModalOpen}
      onClose={onCloseColumnModal}
      columns={columns}
      selectedColumns={selectedColumns}
      onSave={onSaveColumns}
      title="Customize Columns"
    />
  );
};

export default SummaryModals;
