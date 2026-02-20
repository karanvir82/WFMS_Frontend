"use client";
import React from "react";
import ConfigureStep from "@/shared/export/components/ConfigureStep";
import {
  REIMBURSEMENT_MAX_FILE_SIZE,
  REIMBURSEMENT_SAMPLE_FILES,
  REIMBURSEMENT_SUPPORTED_FORMATS,
  REIMBURSEMENT_UPLOAD_TITLE,
} from "../constants/reimbursementBulkUpload.constants";

type ReimbursementConfigureStepProps = React.ComponentProps<typeof ConfigureStep>;

const ReimbursementConfigureStep: React.FC<ReimbursementConfigureStepProps> = ({
  selectedFile,
  onFileSelect,
}) => {
  return (
    <ConfigureStep
      selectedFile={selectedFile}
      onFileSelect={onFileSelect}
      sampleFiles={REIMBURSEMENT_SAMPLE_FILES}
      maxFileSize={REIMBURSEMENT_MAX_FILE_SIZE}
      supportedFormats={REIMBURSEMENT_SUPPORTED_FORMATS}
      title={REIMBURSEMENT_UPLOAD_TITLE}
      subtitle=""
      showSampleDownloads={false}
    />
  );
};

export default ReimbursementConfigureStep;
