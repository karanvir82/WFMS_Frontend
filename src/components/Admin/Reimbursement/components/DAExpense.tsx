"use client";
import React from "react";
import { ExpenseItem, ExpenseSection } from "@/types/travelMode";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";

interface Props {
  activeSection: ExpenseSection;
  daEntries: ExpenseItem[];
  daAmount: string;
  daImages: File[]; // ✅ updated to array
  setDaAmount: (v: string) => void;
  onCameraClick: (s: ExpenseSection) => void;
  onAdd: (s: ExpenseSection) => void;
  onRemoveImage: (index: number) => void; // updated to remove specific image
  onRemoveEntry?: (index: number) => void;
}

const DAExpense: React.FC<Props> = ({
  activeSection,
  daEntries,
  daAmount,
  daImages,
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
            <div
              key={idx}
              className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2"
            >
              <div className="flex items-center">
                <div>DA</div>
                <div className="flex gap-1 ml-4">
                  {item.image?.map((img, i) => (
                    <DownloadableImage
                      key={i}
                      src={URL.createObjectURL(img)}
                      fileName={`da-receipt-${idx + 1}-${i + 1}.png`}
                      className="w-4 h-4"
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <div className="flex items-center">₹ {item.amount}</div>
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
            hasImage={daImages.length > 0} // updated for array
            onRemoveImage={() => onRemoveImage(0)} // you can handle which image to remove
          />
        </>
      )}
    </div>
  );
};

export default DAExpense;
