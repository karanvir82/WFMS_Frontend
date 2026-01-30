"use client";
import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UseMutationResult } from "@tanstack/react-query";

interface Step {
  id: number;
  label: string;
}

interface UploadWizardProps {
  steps: Step[];
  currentStep: number;
  onStepChange: (step: number) => void;
  redirectPath: string;

  ConfigureStepComponent: React.ComponentType<any>;
  MapViewsStepComponent: React.ComponentType<any>;
  PreviewStepComponent: React.ComponentType<any>;

  selectedFile: File | null;
  uploadResponse: any;
  mappedColumns: Record<string, string>;
  previewData: any;

  onFileSelect: (file: File | null) => void;
  onUploadResponse: (data: any) => void;
  onMappedColumnsChange: (mapped: Record<string, string>) => void;
  onPreviewDataChange: (data: any) => void;
  onReset: () => void;

  uploadMutation: UseMutationResult<any, any, File>;
  previewMutation: UseMutationResult<any, any, any>;
  importMutation: UseMutationResult<any, any, any>;

  wizardTitle?: string;
  stepTitles?: Record<number, string>;
}

const UploadWizard: React.FC<UploadWizardProps> = ({
  steps,
  currentStep,
  onStepChange,
  redirectPath,
  ConfigureStepComponent,
  MapViewsStepComponent,
  PreviewStepComponent,
  selectedFile,
  uploadResponse,
  mappedColumns,
  previewData,
  onFileSelect,
  onUploadResponse,
  onMappedColumnsChange,
  onPreviewDataChange,
  onReset,
  uploadMutation,
  previewMutation,
  importMutation,
  wizardTitle = "Upload Wizard",
  stepTitles = {},
}) => {
  const router = useRouter();
  const mapStepRef = useRef<any>(null);
  const isRedirecting = useRef(false);

useEffect(() => {
  if (isRedirecting.current) return; 

  const currentPath = window.location.pathname;
  router.replace(`${currentPath}?step=${currentStep}`);
}, [currentStep]);


  const handleMappings = (mapped: Record<string, string>) => {
    onMappedColumnsChange(mapped);
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!selectedFile) {
        toast.error("Please upload a file before continuing.");
        return;
      }

      uploadMutation.mutate(selectedFile, {
        onSuccess: (response) => {
          if (response.success === false) {
            toast.error(response.message || "File upload failed");
            return;
          }
          toast.success(response.message || "File uploaded successfully!");
          onUploadResponse(response.data);
          onStepChange(2);
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "File upload failed");
        },
      });
    } else if (currentStep === 2) {
      const missing = mapStepRef.current?.validate();

      if (missing && missing.length > 0) {
        toast.error(`Please fill all required fields: ${missing.join(", ")}`);
        return;
      }

      const finalMapped = mapStepRef.current?.getMappedColumns();
      onMappedColumnsChange(finalMapped);

      previewMutation.mutate(
        {
          file_id: uploadResponse.file_id,
          mapped_columns: finalMapped,
        },
        {
          onSuccess: (res) => {
            onPreviewDataChange(res);
            onStepChange(3);
          },

        }
      );
    } else {
      onStepChange(3);
    }
  };

  const prevStep = () => onStepChange(Math.max(currentStep - 1, 1));

  const handleImport = () => {
    if (previewData?.data) {
      importMutation.mutate(
        {
          file_id: previewData.data.file_id,
          mapped_columns: previewData.data.mapped_columns,
        },
        {
          onSuccess: () => {
            toast.success("Import successful!");
            isRedirecting.current = true;

            setTimeout(() => {
              onReset();
              router.push(redirectPath);
            }, 50);
          },
          onError: () => toast.error("Import failed"),
        }
      );
    }
  };

 const cancel = () => {
  isRedirecting.current = true;
  onReset();
  router.push(redirectPath);
};


  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="flex justify-center">
            <ConfigureStepComponent
              selectedFile={selectedFile}
              onFileSelect={onFileSelect}
            />
          </div>
        );
      case 2:
        return (
          <div className="w-full">
            <MapViewsStepComponent
              ref={mapStepRef}
              apiData={uploadResponse}
              selectedFile={selectedFile}
              onMappingsReady={handleMappings}
            />
          </div>
        );
      case 3:
        return (
          <div className="w-full">
            <PreviewStepComponent
              previewData={previewData?.data}
              onImport={handleImport}
            />
          </div>
        );
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    return stepTitles[currentStep] || steps.find(s => s.id === currentStep)?.label || wizardTitle;
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)] relative">
      {/* Loading Overlay */}
      {importMutation.isPending && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1763D0]"></div>
            <p className="text-gray-700 font-medium">Processing import...</p>
          </div>
        </div>
      )}

      <div className="text-center text-black font-medium text-[18px] mb-6 mt-3 mx-1">
        {getStepTitle()}
      </div>

      {/* Step Indicator */}
      <div className="flex justify-center mb-10 mx-1">
        <div className="flex items-center w-full max-w-xl justify-between">
          {steps.map((s, index) => (
            <React.Fragment key={s.id}>
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <div
                  className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-semibold border
                    ${s.id < currentStep
                      ? "bg-[#1763D0] text-white border-[#1763D0]"
                      : s.id === currentStep
                        ? "bg-[#1763D0] text-white border-[#1763D0]"
                        : "bg-transparent text-[#C4C4C4] border-[#C4C4C4]"
                    }`}
                >
                  {s.id < currentStep ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    s.id
                  )}
                </div>

                <div
                  className={`text-[14px] sm:text-[16px] font-normal ${s.id <= currentStep ? "text-black" : "text-[#C4C4C4]"
                    }`}
                >
                  {s.label}
                </div>
              </div>

              {index < steps.length - 1 && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="h-[1px] w-full max-w-[5rem] bg-[#C4C4C4] sm:mt-0 mt-[-24px]" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="shadow-[0_4px_4px_0_#DCDCDC40] mx-[-8px] w-full h-[1px] border-t border-[#eeeeee] mb-3"></div>

      <div className="flex-grow mb-auto">{renderStep()}</div>

      {/* Navigation Buttons */}
      <div className="sticky bottom-0 left-0 mb-[-8px] mx-[-8px] right-0 bg-[#F3F3F3] py-2 px-2 flex justify-between z-10">
        <div className="flex gap-2">
          {currentStep === 2 && (
            <>
              <button
                onClick={prevStep}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md"
              >
                Previous
              </button>
              <button
                onClick={nextStep}
                className="px-6 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md"
              >
                Next
              </button>
            </>
          )}

          {currentStep === 3 && (
            <>
              <button
                onClick={prevStep}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md"
              >
                Previous
              </button>
              <button
                onClick={handleImport}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md"
                disabled={importMutation.isPending}
              >
                {importMutation.isPending ? "Importing..." : "Import"}
              </button>
            </>
          )}
        </div>

        <div className="flex gap-2">
          {currentStep === 1 && (
            <>
              <button
                onClick={nextStep}
                disabled={!selectedFile || uploadMutation.isPending}
                className="px-6 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md disabled:bg-gray-400"
              >
                {uploadMutation.isPending ? "Uploading..." : "Next"}
              </button>

              <button
                onClick={cancel}
                className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md"
              >
                Cancel
              </button>
            </>
          )}

          {currentStep >= 2 && (
            <button
              onClick={cancel}
              className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadWizard;
