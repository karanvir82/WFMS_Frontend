"use client";
import React, { useState } from "react";
import ConfigureStep from "./steps/ConfigureStep";
import MapViewsStep from "./steps/MapViewsStep";
import PreviewStep from "./steps/PreviewStep";
import { useRouter } from "next/navigation";

const SiteUploadWizard = () => {
  const [step, setStep] = useState(1);
  const router = useRouter();

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));
  const cancel = () => {
    router.push("/admin/site");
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
            <MapViewsStep />
          </div>
        );
      case 3:
        return (
          <div className="w-full">
            <PreviewStep />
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
      {/* Title */}
      {/* Dynamic Title */}
      <div className="text-center text-black font-medium text-[18px] mb-6 mt-3 mx-1">
        {step === 1 && "Site Upload"}
        {step === 2 && "Map Views"}
        {step === 3 && "Preview"}
      </div>

      {/* Step Progress - Fixed with centered lines */}
      <div className="flex justify-center mb-10 mx-1">
        <div className="flex items-center w-full max-w-xl  justify-between">
          {steps.map((s, index) => (
            <React.Fragment key={s.id}>
              {/* Step + label (responsive layout) */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-1 sm:gap-2 relative text-center sm:text-left">
                <div
                  className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-semibold border
            ${
              s.id < step
                ? "bg-[#1763D0] text-white border-[#1763D0]"
                : s.id === step
                  ? "bg-[#1763D0] text-white border-[#1763D0]"
                  : "bg-transparent text-[#C4C4C4] border-[#C4C4C4]"
            }`}
                >
                  {s.id < step ? (
                    // ✅ Tick icon for completed steps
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

                {/* Label (responsive positioning) */}
                <div
                  className={`text-[14px] sm:text-[16px] font-normal ${
                    s.id <= step ? "text-black" : "text-[#C4C4C4]"
                  }`}
                >
                  {s.label}
                </div>
              </div>

              {/* Connector line - perfectly centered */}
              {index < steps.length - 1 && (
                <div className="flex-1 flex items-center justify-center">
                  <div
                    className={`h-[1px] w-full max-w-[5rem] bg-[#C4C4C4] sm:mt-0 mt-[-24px] `}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className=" shadow-[0_4px_4px_0_#DCDCDC40] mx-[-8px] w-full h-[1px] border-t border-[#eeeeee] mb-3"></div>
      {/* Step Content */}
      <div className="flex-grow  mb-auto">{renderStep()}</div>

      {/* Footer Buttons */}
      {/* Footer Buttons - fixed to bottom of content area */}
      <div className="sticky bottom-0 left-0 mb-[-8px] mx-[-8px] right-0 bg-[#F3F3F3]  py-2 px-2 flex justify-between z-10">
        {/* Left side buttons */}
        <div className="flex gap-2">
          {step === 2 && (
            <>
              <button
                onClick={prevStep}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md hover:bg-[#1454b0]"
              >
                Previous
              </button>
              <button
                onClick={nextStep}
                className="px-6 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md hover:bg-[#1454b0]"
              >
                Next
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                onClick={prevStep}
                className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md hover:bg-[#1454b0]"
              >
                Previous
              </button>
              <button className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md hover:bg-[#1454b0]">
                Import
              </button>
            </>
          )}
        </div>

        {/* Right side buttons */}
        <div className="flex gap-2">
          {step === 1 && (
            <>
              <button
                onClick={nextStep}
                className="px-6 py-1 text-sm font-medium text-white bg-[#1763D0] rounded-md hover:bg-[#1454b0]"
              >
                Next
              </button>
              <button
                onClick={cancel}
                className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </>
          )}

          {step >= 2 && (
            <button
              onClick={cancel}
              className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SiteUploadWizard;
