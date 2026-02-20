"use client";
import React from "react";
import UploadWizard from "@/shared/export/components/UploadWizard";
import ReimbursementConfigureStep from "./ReimbursementConfigureStep";
import ReimbursementMapStep from "./ReimbursementMapStep";
import ReimbursementPreviewStep from "./ReimbursementPreviewStep";
import { useReimbursementBulkUpload } from "../hooks/useReimbursementBulkUpload";
import { getReimbursementBulkUploadConfig } from "../utils/reimbursementBulkUpload.helpers";

const ReimbursementBulkUploadPage: React.FC = () => {
  const {
    step,
    selectedFile,
    uploadResponse,
    mappedColumns,
    previewData,
    setStep,
    setSelectedFile,
    setUploadResponse,
    setMappedColumns,
    setPreviewData,
    resetAll,
    uploadMutation,
    previewMutation,
    importMutation,
  } = useReimbursementBulkUpload();

  const { steps, stepTitles, wizardTitle, redirectPath } =
    getReimbursementBulkUploadConfig();

  return (
    <UploadWizard
      steps={steps}
      currentStep={step}
      onStepChange={setStep}
      redirectPath={redirectPath}
      ConfigureStepComponent={ReimbursementConfigureStep}
      MapViewsStepComponent={ReimbursementMapStep}
      PreviewStepComponent={ReimbursementPreviewStep}
      selectedFile={selectedFile}
      uploadResponse={uploadResponse}
      mappedColumns={mappedColumns}
      previewData={previewData}
      onFileSelect={setSelectedFile}
      onUploadResponse={setUploadResponse}
      onMappedColumnsChange={setMappedColumns}
      onPreviewDataChange={setPreviewData}
      onReset={resetAll}
      uploadMutation={uploadMutation}
      previewMutation={previewMutation}
      importMutation={importMutation}
      wizardTitle={wizardTitle}
      stepTitles={stepTitles}
    />
  );
};

export default ReimbursementBulkUploadPage;
