"use client";
import React from "react";
import PreviewStep from "@/shared/export/components/PreviewStep";
import { REIMBURSEMENT_ENTITY_NAME } from "../constants/reimbursementBulkUpload.constants";

type ReimbursementPreviewStepProps = React.ComponentProps<typeof PreviewStep>;

const ReimbursementPreviewStep: React.FC<ReimbursementPreviewStepProps> = (
  props
) => {
  return <PreviewStep {...props} entityName={REIMBURSEMENT_ENTITY_NAME} />;
};

export default ReimbursementPreviewStep;
