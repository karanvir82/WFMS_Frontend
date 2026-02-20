"use client";
import React from "react";
import UploadWizard from "@/shared/export/components/UploadWizard";
import ConfigureStep from "@/shared/export/components/ConfigureStep";
import MapViewsStep from "@/shared/export/components/MapViewsStep";
import PreviewStep from "@/shared/export/components/PreviewStep";
import { createUploadStore } from "@/store/useUploadStore";
import { useMutation } from "@tanstack/react-query";
import * as XLSX from "xlsx";

// Create a specific store for Employee uploads
const useEmployeeUploadStore = createUploadStore();

// API functions (replace with your actual API calls)
const uploadEmployeeFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/employee/bulk/upload", {
    method: "POST",
    body: formData,
  });
  return response.json();
};

const previewEmployeeUpload = async (payload: any) => {
  const response = await fetch("/api/employee/bulk/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return response.json();
};

const importEmployees = async (payload: any) => {
  const response = await fetch("/api/employee/bulk/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return response.json();
};

// Define label mapping for employee fields
const employeeLabelMap: Record<string, string> = {
  employee_id: "Employee ID",
  first_name: "First Name",
  last_name: "Last Name",
  email: "Email",
  phone: "Phone Number",
  department: "Department",
  position: "Position",
  hire_date: "Hire Date",
};

const EmployeeUploadWizard = () => {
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
    setPreviewResponse,
    resetAll,
  } = useEmployeeUploadStore();

  const uploadMutation = useMutation({
    mutationFn: uploadEmployeeFile,
  });

  const previewMutation = useMutation({
    mutationFn: previewEmployeeUpload,
  });

  const importMutation = useMutation({
    mutationFn: importEmployees,
  });

  // Custom download function for employee reference file
  const handleDownloadReference = async () => {
    const sampleCsv = await fetch("/samples/employee_bulk_upload_sample.csv").then(
      (res) => res.text()
    );

    const departments = [
      { name: "Engineering" },
      { name: "Sales" },
      { name: "Marketing" },
      { name: "HR" },
    ];

    const positions = [
      { name: "Manager" },
      { name: "Developer" },
      { name: "Designer" },
      { name: "Analyst" },
    ];

    const wb = XLSX.utils.book_new();

    const workbook = XLSX.read(sampleCsv, { type: "string" });
    const sampleSheet = workbook.Sheets[workbook.SheetNames[0]];
    XLSX.utils.book_append_sheet(wb, sampleSheet, "Sample Employees");

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(departments),
      "Departments"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(positions),
      "Positions"
    );

    XLSX.writeFile(wb, "employee_bulk_upload_with_data.xlsx");
  };

  const EmployeeConfigureStep = () => (
    <ConfigureStep
      selectedFile={selectedFile}
      onFileSelect={setSelectedFile}
      sampleFiles={{
        csv: "/samples/employee_bulk_upload_sample.csv",
        xlsx: "/samples/employee_bulk_upload_sample.xlsx",
      }}
      maxFileSize="5 MB"
      supportedFormats="CSV, TSV, or XLS"
      onDownloadReference={handleDownloadReference}
      downloadButtonLabel="Download Employee Import Reference File with Data"
      title="Employee Upload"
      subtitle="Upload employee data in bulk"
    />
  );

  const EmployeeMapViewsStep = React.forwardRef<any, any>((props, ref) => (
    <MapViewsStep
      {...props}
      ref={ref}
      labelMap={employeeLabelMap}
      redirectOnError="/employee/EmployeeUploadWizard?step=1"
      sectionTitle="Employee Details"
      fileLabel="Your Selected File"
    />
  ));

  const EmployeePreviewStep = (props: any) => (
    <PreviewStep
      {...props}
      entityName="Employees"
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
      redirectPath="/employee"
      ConfigureStepComponent={EmployeeConfigureStep}
      MapViewsStepComponent={EmployeeMapViewsStep}
      PreviewStepComponent={EmployeePreviewStep}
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
      wizardTitle="Employee Upload"
      stepTitles={{
        1: "Employee Upload",
        2: "Map Employee Fields",
        3: "Preview Employees",
      }}
    />
  );
};

export default EmployeeUploadWizard;
