import React, { useRef, useEffect, useState } from "react";

// Interfaces
interface Position {
  top: number;
  left: number;
}

interface Viewport {
  width: number;
  height: number;
}

interface TimelineItem {
  title: string;
  remark: string;
}

interface TaskCardProps {
  isOpen: boolean;
  onClose: () => void;
  triggerPosition?: Position | null;
}

interface TaskCardState {
  top: number;
  left: number;
}

// Component
const TaskCard: React.FC<TaskCardProps> = ({
  isOpen,
  onClose,
  triggerPosition,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [adjustedPosition, setAdjustedPosition] = useState<TaskCardState>({
    top: 0,
    left: 0,
  });

  const timelineData: TimelineItem[] = [
    { title: "Completed Task", remark: "Survey1, Survey2" },
    { title: "Approved by Project Manager", remark: "Remarks by PM" },
    { title: "Pending from Delivery Head", remark: "Remarks by DH" },
    { title: "Pending from HR", remark: "Remarks by HR" },
  ];

  const calculatePosition = (triggerPos: Position): TaskCardState => {
    const cardWidth = 220;
    const cardHeight = 301;
    const viewport: Viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
    };

    let left = triggerPos.left - cardWidth;
    let top = triggerPos.top;

    // Boundary checks
    if (left + cardWidth > viewport.width) {
      left = viewport.width - cardWidth - 10;
    }

    if (left < 10) {
      left = 10;
    }

    if (top + cardHeight > viewport.height) {
      top = triggerPos.top - cardHeight;
    }

    return { top, left };
  };

  useEffect(() => {
    if (isOpen && triggerPosition) {
      const newPosition = calculatePosition(triggerPosition);
      setAdjustedPosition(newPosition);
    }
  }, [isOpen, triggerPosition]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-transparent z-40" onClick={onClose} />
      <div
        ref={cardRef}
        className="fixed z-50 min-w-[220px] min-h-[200px] border border-[#CECECE] rounded-[20px]  p-3  bg-white"
        style={{
          top: `${adjustedPosition.top - 18}px`,
          left: `${adjustedPosition.left}px`,
        }}
      >
        <div className="flex justify-between items-start mb-2">
          <p className="text-[12px] font-normal text-black leading-none tracking-normal">
            Circle: HP
          </p>
          <button
            className=" text-[#1763D0] font-normal text-[10px] leading-none tracking-normal"
            onClick={onClose}
          >
            ✖
          </button>
        </div>

        <h2 className=" font-light text-[14px] text-[#1763D0] leading-none tracking-normal mb-3">
          I-HR-SIWA-ENB-9010
        </h2>

        <div className="space-y-4">
          {timelineData.map((item: TimelineItem, index: number) => (
            <div key={index} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-3 h-3 rounded-full border-2 ${
                    index === 0
                      ? "border-[#1763D0] border-3"
                      : "border-[#1763D0] border-1"
                  }`}
                ></div>
                {index < 3 && <div className="w-px h-6 bg-gray-300"></div>}
              </div>
              <div>
                <p className="text-[12px] font-light text-black leading-none tracking-normal mb-1">
                  {item.title}
                </p>
                <p className="text-[10px] font-extralight text-black leading-none tracking-normal">
                  {item.remark}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default TaskCard;
