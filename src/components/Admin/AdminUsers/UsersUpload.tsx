"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation"; 
import { toast } from "sonner"; 
import ConfigureStep from "./steps/ConfigureStep";
import PreviewStep from "./steps/PreviewStep";
import MapViewsStep from "./steps/MapViewsStep";
import { useUserUploadStore } from "@/store/useUserUploadStore";
import { usePreviewUsersBulkUpload } from "@/hooks/usePreviewUsersBulkUpload";
import { useUsersBulkImport } from "@/hooks/useUserBulkImport";
import { useUsersBulkUpload } from "@/hooks/useUserBulkUpload";

const UsersUpload = () => {
  const router = useRouter();
  const {
    step,
    selectedFile,
    uploadResponse,
    mappedColumns,
    previewData,
    previewResponse,
    setStep,
    setSelectedFile,
    setUploadResponse,
    setMappedColumns,
    setPreviewData,
    setPreviewResponse,
    resetAll
  } = useUserUploadStore();

  const previewMutation = usePreviewUsersBulkUpload();
  const importMutation = useUsersBulkImport();
  const uploadMutation = useUsersBulkUpload();
  const mapStepRef = useRef<any>(null);

  useEffect(() => {
    router.replace(`/admin/users/UsersUpload?step=${step}`);
  }, [step]);
const handleMappings = (mapped: Record<string, string>) => {
  setMappedColumns(mapped);  
}; 
 const nextStep = () => {
  if (step === 1) {
    if (!selectedFile) {
      toast.error("Please upload a file before continuing.");
      return;
    }

    uploadMutation.mutate(selectedFile, {
      onSuccess: (response) => {
        toast.success(response.message || "File uploaded successfully!");
        setUploadResponse(response.data);
        setStep(2);
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || "File upload failed");
      },
    });

  } else if (step === 2) {
    const missing = mapStepRef.current?.validate();

    if (missing.length > 0) {
      toast.error(`Please fill all required fields: ${missing.join(", ")}`);
      return;
    }

    const finalMapped = mapStepRef.current?.getMappedColumns();
    setMappedColumns(finalMapped);

    previewMutation.mutate(
      {
        file_id: uploadResponse.file_id,
        mapped_columns: finalMapped,
      },
      {
        onSuccess: (res) => {
          setPreviewData(res);
          setPreviewResponse(res);
          setStep(3);
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Preview failed");
        },
      }
    );

  } else {
    setStep(3);
  }
};

  const prevStep = () => setStep(Math.max(step - 1, 1));

  const handleImport = (payload: any) => {
    importMutation.mutate(payload, {
      onSuccess: () => toast.success("Import successful!"),
      onError: () => toast.error("Import failed"),
    });
  };

  const cancel = () => {
    resetAll();
    router.push("/admin/users");
  };


  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="flex justify-center">
            <ConfigureStep />
          </div>
        );
      case 2:

        return (
          <div className="w-full">
            <MapViewsStep ref={mapStepRef} apiData={uploadResponse}
              selectedFile={selectedFile}
              onMappingsReady={handleMappings}
            />
          </div>
        );
      case 3:
        return (
          <div className="w-full">
            <PreviewStep
              previewData={previewData?.data}
              onImport={handleImport}
            />
          </div>
        );
      default:
        return null;
    }
  };


  const steps = [
    { id: 1, label: "Configure" },
    { id: 2, label: "Map Views" },
    { id: 3, label: "Preview" },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      <div className="text-center text-black font-medium text-[18px] mb-6 mt-3 mx-1">
        {step === 1 && "Employee Upload"}
        {step === 2 && "Map Views"}
        {step === 3 && "Preview"}
      </div>

      <div className="flex justify-center mb-10 mx-1">
        <div className="flex items-center w-full max-w-xl  justify-between">
          {steps.map((s, index) => (
            <React.Fragment key={s.id}>
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <div
                  className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-semibold border
                    ${s.id < step
                      ? "bg-[#1763D0] text-white border-[#1763D0]"
                      : s.id === step
                        ? "bg-[#1763D0] text-white border-[#1763D0]"
                        : "bg-transparent text-[#C4C4C4] border-[#C4C4C4]"
                    }`}
                >
                  {s.id < step ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    s.id
                  )}
                </div>

                <div
                  className={`text-[14px] sm:text-[16px] font-normal ${s.id <= step ? "text-black" : "text-[#C4C4C4]"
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

      <div className="sticky bottom-0 left-0 mb-[-8px] mx-[-8px] right-0 bg-[#F3F3F3] py-2 px-2 flex justify-between z-10">
        <div className="flex gap-2">
          {step === 2 && (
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

          {step === 3 && (
            <>
              <button
                onClick={prevStep}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md"
              >
                Previous
              </button>
              <button
                onClick={() => {
                  if (previewData?.data) {
                    importMutation.mutate(
                      {
                        file_id: previewData.data.file_id,
                        mapped_columns: previewData.data.mapped_columns,
                      },
                      {
                        onSuccess: () => {
                          toast.success("Import successful!");
                          resetAll();
                          setTimeout(() => {
                            router.push("/admin/users");
                          }, 0);
                        },
                        onError: () => toast.error("Import failed"),
                      }
                    );
                  }
                }}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md"
                disabled={importMutation.isPending}
              >
                {importMutation.isPending ? "Importing..." : "Import"}
              </button>
            </>
          )}
        </div>

        <div className="flex gap-2">
          {step === 1 && (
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

          {step >= 2 && (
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

export default UsersUpload;
