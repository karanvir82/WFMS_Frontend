"use client";
import React from "react";
import { ExpenseItem, ExpenseSection } from "@/types/travelMode";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";

interface Props {
  activeSection: ExpenseSection;
  daEntries: ExpenseItem[];
  daAmount: string;
  daImage: string | null;
  setDaAmount: (v: string) => void;
  onCameraClick: (s: ExpenseSection) => void;
  onAdd: (s: ExpenseSection) => void;
  onRemoveImage: () => void;
  onRemoveEntry?: (index: number) => void;
}

const DAExpense: React.FC<Props> = ({
  activeSection,
  daEntries,
  daAmount,
  daImage,
  setDaAmount,
  onCameraClick,
  onAdd,
  onRemoveImage,
  onRemoveEntry,
}) => {
  return (
    <div>
      {activeSection === "DA" && (
        <>
          {daEntries.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2">
              <div className="flex items-center">
                <div>DA</div>
                <div>
                  {item.image && (
                    <DownloadableImage
                      src={item.image}
                      fileName={`da-receipt-${idx + 1}.png`}
                      className="w-3.5 h-3.5 ml-3"
                    />
                  )}
                </div>
              </div>
              <div className="flex gap-2 items-center">
              <div className="flex  items-center">₹ {item.amount}</div>
              
              <button
                type="button"
                onClick={() => onRemoveEntry?.(idx)}
                className="ml-2 text-red-500 hover:text-red-600"
                aria-label={`Remove da entry ${idx + 1}`}
              >
                ✕
              </button>
            </div>
            </div>
          ))}

          <ExpenseActionRow
            amount={daAmount}
            setAmount={setDaAmount}
            onCameraClick={() => onCameraClick("DA")}
            onAdd={() => onAdd("DA")}
            hasImage={!!daImage}
            onRemoveImage={onRemoveImage}
          />
        </>
      )}
    </div>
  );
};

export default DAExpense;
