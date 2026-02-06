"use client";
import React from "react";
import UploadWizard from "@/components/BulkUpload/UploadWizard";
import ConfigureStep from "@/components/BulkUpload/ConfigureStep";
import MapViewsStep from "@/components/BulkUpload/MapViewsStep";
import PreviewStep from "@/components/BulkUpload/PreviewStep";
import { createUploadStore } from "@/store/useUploadStore";
import { 
  useBulkDisbursementUpload,
  usePreviewReimbursementUpload,
  useImportReimbursement 
} from "@/hooks/useReburismentForm";

const useReimbursementUploadStore = createUploadStore();

const reimbursementLabelMap: Record<string, string> = {
  claim_unique_id: "Claim Unique Id",
  employee_email: "Employee Email",
  circle_code: "Circle",
  amount_disbursed: "Amount Disbursed",
  remarks: "Remarks",
};
  const ReimbursementMapViewsStep = React.forwardRef<any, any>((props, ref) => (
    <MapViewsStep
      {...props}
      ref={ref}
      labelMap={reimbursementLabelMap}
      redirectOnError="/admin/reimbursement/Upload?step=1"
      sectionTitle="Reimbursement Details"
      fileLabel="Your Selected File"
    />
  )); 
const ReburismentBulkUpload: React.FC = () => {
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
  } = useReimbursementUploadStore();

  const uploadMutation = useBulkDisbursementUpload();
  const previewMutation = usePreviewReimbursementUpload();
  const importMutation = useImportReimbursement();

  const ReimbursementConfigureStep = () => (
    <ConfigureStep
      selectedFile={selectedFile}
      onFileSelect={setSelectedFile}
      sampleFiles={{
        csv: "/samples/reimbursement_bulk_upload_sample.csv",
      }}
      maxFileSize="5 MB"
      supportedFormats="CSV, XLS, or XLSX"
      title="Disbursement Upload"
      subtitle=""
      showSampleDownloads={false}
    />
  );



  const ReimbursementPreviewStep = (props: any) => (
    <PreviewStep
      {...props}
      entityName="Reimbursements"
    />
  );

  return (
    <UploadWizard
      steps={[
        { id: 1, label: "Configure" },
        { id: 2, label: "Map Views" },
        { id: 3, label: "Preview" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      redirectPath="/admin/reimbursement/disbursement"
      ConfigureStepComponent={ReimbursementConfigureStep}
      MapViewsStepComponent={ReimbursementMapViewsStep}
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
      wizardTitle="Disbursement Upload"
      stepTitles={{
        1: "Disbursement Upload",
        2: "Map Disbursement Fields",
        3: "Preview Disbursements",
      }}
    />
  );
};

export default ReburismentBulkUpload;