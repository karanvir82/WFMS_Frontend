"use client";
import React from "react";

interface StatusCardData {
  circle: string;
  ticketId: string;
  steps: Array<{
    title: string;
    remarkBy: string;
    isCompleted: boolean;
  }>;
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
  const cardData = data || {
    circle: "HP",
    ticketId: "I-HR-SIWA-ENB-9010",
    steps: [
      {
        title: "Completed Task",
        remarkBy: "Survey1, Survey2",
        isCompleted: true,
      },
      {
        title: "Approved by Project Manager",
        remarkBy: "Remarks by PM",
        isCompleted: true,
      },
      {
        title: "Pending from Delivery Head",
        remarkBy: "Remarks by DH",
        isCompleted: false,
      },
      {
        title: "Pending from HR",
        remarkBy: "Remarks by HR",
        isCompleted: false,
      },
    ],
  };

  return (
    <div
      ref={positionRef}
      className="status-card-container p-2 rounded-[20px] border border-[#cecece] w-60 bg-white "
    >
      <div className="flex justify-between items-center">
        <p className="text-[12px] text-black font-normal">
          Circle: {cardData.circle}
        </p>
        <button
          onClick={onClose}
          className="text-[#1763D0] text-xs font-normal"
        >
          ✖
        </button>
      </div>
      <p className="text-[#1763D0] font-light text- mt-1">
        {cardData.ticketId}
      </p>
      <div className="mt-2 relative">
        <div className="space-y-1">
          {cardData.steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Draw connecting line between circles (except for the last one) */}
              {index < cardData.steps.length - 1 && (
                <div
                  className="absolute left-[4px] top-[14px] w-[1px] border-l border-dashed border-[#1763D0]"
                  style={{ height: "calc(100% )" }}
                ></div>
              )}

              <div className="flex">
                {/* Circle */}
                <div className="relative z-10 mr-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full border flex-shrink-0
                    ${step.isCompleted ? "bg-[#1763D0] border-[#1763D0]" : "border-[#1763D0] bg-white"}`}
                  ></div>
                </div>

                {/* Content */}
                <div className="flex flex-col">
                  <p className="text-[10px] text-black font-light -mt-2">
                    {step.title}
                  </p>
                  <p className="text-[8px] text-black font-extralight -mt-2 mb-2">
                    {step.remarkBy}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
