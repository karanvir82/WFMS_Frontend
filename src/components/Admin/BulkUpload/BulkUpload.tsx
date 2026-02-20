"use client";
import React, { useState } from "react";

import ConfigureStep from "./steps/ConfigureStep";
import MapViewsStep from "./steps/MapViewStep";
import PreviewStep from "./steps/PreviewStep";
import { BulkUploadConfig } from "@/components/shared/bulk-upload/types/config/BulkUpload";
import { parseFileHeaders } from "@/components/shared/bulk-upload/utils/MockFile";
import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";


interface UploadWizardProps {
  startStep?: 1 | 2 | 3;
  config: BulkUploadConfig;
}

export const UploadWizard: React.FC<UploadWizardProps> = ({ startStep = 1, config }) => {
  const [step, setStep] = useState<number>(startStep);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileHeaders, setFileHeaders] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const nextStep = async () => {
    if (step === 1) {
      if (!selectedFile) {
        alert("Please upload a file before continuing.");
        return;
      }
      
      setIsLoading(true);
      try {
        const headers = await parseFileHeaders(selectedFile);
        setFileHeaders(headers);
        setStep(2);
      } catch (error) {
        alert("Error parsing file");
      } finally {
        setIsLoading(false);
      }

    } else if (step === 2) {
      setStep(3);
    } else {
      setStep(3);
    }
  };

  const prevStep = () => setStep(Math.max(step - 1, 1));

  const cancel = () => {
    setSelectedFile(null);
    setStep(startStep);
  };

  const renderStep = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center p-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1763D0]"></div>
          <p className="mt-2 text-gray-600">Processing file...</p>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <div className="flex justify-center">
            <ConfigureStep 
              selectedFile={selectedFile} 
              setSelectedFile={setSelectedFile} 
              config={config} 
            />
          </div>
        );
      case 2:
        return (
          <div className="w-full">
            <MapViewsStep 
              selectedFile={selectedFile} 
              config={config} 
              fileHeaders={fileHeaders} 
            />
          </div>
        );
      case 3:
        return (
          <div className="w-full">
            <PreviewStep
              config={config}
              previewData={{
                file_id: "1",
                ready_to_insert: 25,
                total_rows: 30,
                skipped_rows: 5,
                unmapped_columns: ["Extra"],
                logs: [],
                error_rows: 0,
                duplicate_rows: 0,
                mapped_columns: {},
              }}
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
        {step === 1 && `${config.title}`}
        {step === 2 && "Map Views"}
        {step === 3 && "Preview"}
      </div>

      <div className="flex justify-center mb-10 mx-1">
        <div className="flex items-center w-full max-w-xl justify-between">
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

      <div className="sticky bottom-0 left-0 mb-[-8px] mx-[-8px] right-0 bg-[#F3F3F3] py-3 px-4 flex justify-between items-center z-10">
        <div className="flex gap-2">
          {step === 2 && (
            <>
             <Button
  variant="secondary"
  size="sm"
  onClick={prevStep}
  className="flex items-center gap-1"
>
  <ChevronLeft size={14} className="mt-0.5 -mx-1"  />
  Previous
</Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={nextStep}
              >
                Next
                 <ChevronRight size={14} className="mt-0.5 -mx-1"  />
              </Button>
            </>
          )}

          {step === 3 && (
            <>
             <Button
  variant="secondary"
  size="sm"
  onClick={prevStep}
  className="flex items-center gap-1"
>
  <ChevronLeft size={14} className="mt-0.5 -mx-1"  />
  Previous
</Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  alert("Import functionality would go here");
                  setStep(1);
                  setSelectedFile(null);
                }}
              >
                Import
              </Button>
            </>
          )}
        </div>

        <div className="flex gap-2">
          {step === 1 && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={nextStep}
                disabled={!selectedFile || isLoading}
                isLoading={isLoading}
              >
                {isLoading ? "Processing..." : "Next"}
                 <ChevronRight size={14} className="mt-0.5 -mx-1" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={cancel}
              >
                Cancel
              </Button>
            </>
          )}

          {step >= 2 && (
            <Button
              variant="outline"
              size="sm"
              onClick={cancel}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadWizard;