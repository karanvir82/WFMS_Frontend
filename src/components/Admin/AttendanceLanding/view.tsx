"use client";
import React from "react";

interface StatusCardData {
  employee_name: string;
  date: string;
  employee_remarks?: string | null;
  action?: string;
  logs?: {
    PM?: {
      is_approved: boolean;
      remarks: string | null;
    };
    OPS?: {
      is_approved: boolean;
      remarks: string | null;
    };
    HR?: {
      is_approved: boolean;
      remarks: string | null;
    };
    ADMIN?: {
      is_approved: boolean;
      remarks: string | null;
    };
  };
}

interface StatusCardProps {
  data?: StatusCardData;
  onClose: () => void;
  positionRef?: React.RefObject<HTMLDivElement>;
}

export default function StatusCard({
  data,
  onClose,
  positionRef,
}: StatusCardProps) {
  if (!data) return null;

  const steps = [
    ...(data?.logs?.ADMIN?.is_approved
      ? [
          {
            key: "ADMIN",
            title: "Approved by Admin",
            remarkBy: data?.logs?.ADMIN?.remarks || "No remarks",
            isCompleted: true,
          },
        ]
      : []),

    ...(data?.logs?.HR?.is_approved
      ? [
          {
            key: "HR",
            title: "Approved by HR",
            remarkBy: data?.logs?.HR?.remarks || "No remarks",
            isCompleted: true,
          },
        ]
      : []),

    ...(data?.logs?.OPS?.is_approved
      ? [
          {
            key: "OPS",
            title: "Approved by Operations",
            remarkBy: data?.logs?.OPS?.remarks || "No remarks",
            isCompleted: true,
          },
        ]
      : []),

    ...(data?.logs?.PM?.is_approved
      ? [
          {
            key: "PM",
            title: "Approved by Project Manager",
            remarkBy: data?.logs?.PM?.remarks || "No remarks",
            isCompleted: true,
          },
        ]
      : []),
    {
      key: "SUBMITTED",
      title: "Submitted",
      remarkBy: data?.employee_remarks || "No remarks",
      isCompleted: true,
    },
  ];

  return (
    <div
      ref={positionRef}
      className="status-card-container p-4 rounded-[20px] border border-[#cecece] w-60 bg-white shadow-lg"
    >
      {/* Header with employee info */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-sm font-normal text-[12px] text-[#071C50] ">
            {data.employee_name}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-sm font-normal"
        >
          ✖
        </button>
      </div>

      <div className="relative ">
        {/* Main vertical line - simpler approach */}

        {steps.map((step, index) => (
          <div key={step.key} className="relative flex items-start">
            {/* Left column (circle + connector) */}
            <div className="relative flex flex-col items-center mr-3">
              {/* Circle */}
              <div
                className={`w-4 h-4 rounded-full border-4 border-[#1763D0]
                  
                }`}
              />

              {/* Connector line (only if NOT last step) */}
              {index < steps.length - 1 && (
                <div className="w-px h-9 border-l border-dashed border-[#1763d0]" />
              )}
            </div>

            {/* Content */}
            <div className="">
              <p className="text-xs font-light text-black">{step.title}</p>
              <p className="text-[10px] text-black font-extralight -mt-0.5">
                {step.remarkBy}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
