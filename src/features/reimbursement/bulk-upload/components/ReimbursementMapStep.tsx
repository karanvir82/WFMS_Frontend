"use client";
import React from "react";
import MapViewsStep from "@/shared/export/components/MapViewsStep";
import {
  REIMBURSEMENT_FILE_LABEL,
  REIMBURSEMENT_LABEL_MAP,
  REIMBURSEMENT_REDIRECT_ON_ERROR,
  REIMBURSEMENT_SECTION_TITLE,
} from "../constants/reimbursementBulkUpload.constants";

type ReimbursementMapStepProps = React.ComponentProps<typeof MapViewsStep>;

const ReimbursementMapStep = React.forwardRef<any, ReimbursementMapStepProps>(
  (props, ref) => (
    <MapViewsStep
      {...props}
      ref={ref}
      labelMap={REIMBURSEMENT_LABEL_MAP}
      redirectOnError={REIMBURSEMENT_REDIRECT_ON_ERROR}
      sectionTitle={REIMBURSEMENT_SECTION_TITLE}
      fileLabel={REIMBURSEMENT_FILE_LABEL}
    />
  )
);

ReimbursementMapStep.displayName = "ReimbursementMapStep";

export default ReimbursementMapStep;
