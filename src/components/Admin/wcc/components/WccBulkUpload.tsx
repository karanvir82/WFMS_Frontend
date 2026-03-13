"use client";
import React from "react";
import UploadWizard from "@/components/BulkUpload/UploadWizard";
import ConfigureStep from "@/components/BulkUpload/ConfigureStep";
import MapViewsStep from "@/components/BulkUpload/MapViewsStep";
import PreviewStep from "@/components/BulkUpload/PreviewStep";
import { createUploadStore } from "@/store/useUploadStore";
import { useSearchParams } from "next/navigation";

import { useBulkWccUpload, useImportWcc, usePreviewWccUpload } from "../hooks/useWcc";

const useWccUploadStore = createUploadStore();

const wccLabelMap: Record<string, string> = {
  wcc_bundle_id: "WCC Bundle ID",
  po_number: "PO Number",
  site_id: "Site ID",
  type: "Type",
  activity: "Activity",
  wcc_status: "WCC Status",
  wcc_sign_completion_date: "WCC Sign Completion Date",
  wcc_recive_date: "WCC Receive Date",
  wcc_no: "WCC No",
  wcc_recieving_amt: "WCC Receiving Amount",
  remarks: "Remarks",
};

  const WccMapViewsStep = React.forwardRef<any, any>((props, ref) => (
    <MapViewsStep
      {...props}
      ref={ref}
      labelMap={wccLabelMap}
      redirectOnError="/admin/wcc/upload?step=1"
      sectionTitle="WCC Details"
      fileLabel="Your Selected File"
    />
  )); 
const WccBulkUpload: React.FC = () => {
  const {
    step,
    selectedFile,
    uploadResponse,
    previewData,
    setStep,
    setSelectedFile,
    mappedColumns,
    setUploadResponse,
    setMappedColumns,
    setPreviewData,
    resetAll,
  } = useWccUploadStore();

const searchParams = useSearchParams();
const [poID, setPoID] = React.useState<string | null>(null);

React.useEffect(() => {
  const id = searchParams.get("po_id"); // ✅ fixed
  if (id) {
    setPoID(id);
  }
}, [searchParams]);

console.log("PO ID from URL:", poID);
  const mappedColumnsRef = React.useRef<Record<string, string>>({});

  const uploadMutation = useBulkWccUpload();
  const previewMutation = usePreviewWccUpload();
  const importMutation = useImportWcc();

  const handleMappedColumnsChange = React.useCallback(
    (mapped: Record<string, string>) => {
      mappedColumnsRef.current = mapped;
      setMappedColumns(mapped);
    },
    [setMappedColumns],
  );

  const normalizePreviewResponse = React.useCallback(
    (response: any) => {
      if (!response || typeof response !== "object") {
        return response;
      }

      const rawData = response.data || {};
      const logs = Array.isArray(rawData.logs)
        ? rawData.logs.map((log: any, index: number) => {
            const errors = Array.isArray(log?.errors)
              ? log.errors
              : Array.isArray(log?.error)
                ? log.error
                : [];

            return {
              ...log,
              row_number:
                log?.row_number ??
                log?.row ??
                (typeof log?.row === "number" ? log.row : index + 1),
              error: errors,
              status: errors.length ? "error" : log?.status ?? "ok",
            };
          })
        : [];

      return {
        ...response,
        data: {
          file_id: rawData.file_id ?? uploadResponse?.file_id ?? "",
          mapped_columns:
            rawData.mapped_columns ?? mappedColumnsRef.current ?? {},
          total_rows: rawData.total_rows ?? logs.length ?? 0,
          ready_to_insert:
            rawData.ready_to_insert ?? rawData.ready_count ?? rawData.ready ?? 0,
          skipped_rows:
            rawData.skipped_rows ?? rawData.error_count ?? rawData.errors ?? 0,
          error_rows:
            rawData.error_rows ?? rawData.error_count ?? rawData.errors ?? 0,
          duplicate_rows: rawData.duplicate_rows ?? 0,
          unmapped_columns: rawData.unmapped_columns ?? [],
          logs,
        },
      };
    },
    [uploadResponse?.file_id],
  );

  const handlePreviewDataChange = React.useCallback(
    (response: any) => {
      setPreviewData(normalizePreviewResponse(response));
    },
    [normalizePreviewResponse, setPreviewData],
  );

  const WccConfigureStep = () => (
    <ConfigureStep
      selectedFile={selectedFile}
      onFileSelect={setSelectedFile}
      sampleFiles={{
        csv: "/samples/wcc_bulk_upload_sample.csv",
      }}
      maxFileSize="5 MB"
      supportedFormats="CSV, XLS, or XLSX"
      title="WCC Upload"
      subtitle=""
      showSampleDownloads={false}
    />
  );



  const WccPreviewStep = (props: any) => (
    <PreviewStep
      {...props}
      entityName="WCC"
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
      redirectPath={`/admin/wcc?po_id=${poID}`}
      ConfigureStepComponent={WccConfigureStep}
      MapViewsStepComponent={WccMapViewsStep}
      PreviewStepComponent={WccPreviewStep}
      selectedFile={selectedFile}
      uploadResponse={uploadResponse}
      mappedColumns={mappedColumns}
      previewData={previewData}
      onFileSelect={setSelectedFile}
      onUploadResponse={setUploadResponse}
      onMappedColumnsChange={handleMappedColumnsChange}
      onPreviewDataChange={handlePreviewDataChange}
      onReset={resetAll}
      uploadMutation={uploadMutation}
      previewMutation={previewMutation}
      importMutation={importMutation}
      wizardTitle="WCC Upload"
      stepTitles={{
        1: "WCC Upload",
        2: "Map WCC Fields",
        3: "Preview WCC",
      }}
    />
  );
};

export default WccBulkUpload;