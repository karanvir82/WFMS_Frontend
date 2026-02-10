"use client";
import React from "react";
import { ExpenseSection } from "@/types/travelMode";
import { TextInput } from "@/components/common/FormField/InputText";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";

interface Props {
  activeSection: ExpenseSection;
  otherEntries: any[];
  otherName: string;
  otherAmount: string;
  otherImages: File[]; // ✅ support multiple images
  setOtherName: (v: string) => void;
  setOtherAmount: (v: string) => void;
  onCameraClick: (s: ExpenseSection) => void;
  onAdd: (s: ExpenseSection) => void;
  onRemoveImage: (index: number) => void; // remove specific image
  onRemoveEntry?: (index: number) => void;
}

const OtherExpense: React.FC<Props> = ({
  activeSection,
  otherEntries,
  otherName,
  otherAmount,
  otherImages,
  setOtherName,
  setOtherAmount,
  onCameraClick,
  onAdd,
  onRemoveImage,
  onRemoveEntry
}) => {
  return (
    <div>
      {activeSection === "OTHER" && (
        <>
          {otherEntries.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2">
              <div className="flex items-center gap-1">
                <div>{item.typeName || "Other"}</div>
                <div className="flex gap-1 ml-2">
                  {item.image?.map((img: File, i: number) => (
                    <DownloadableImage
                      key={i}
                      src={URL.createObjectURL(img)}
                      fileName={`other-receipt-${idx + 1}-${i + 1}.png`}
                      className="w-4 h-4 ml-1"
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
              <div className="flex items-center">₹ {item.amount}</div>
              <button
                type="button"
                onClick={() => onRemoveEntry?.(idx)}
                className="ml-2 text-red-500 hover:text-red-600"
                aria-label={`Remove other entry ${idx + 1}`}
              >
                ✕
              </button>
            </div>
            </div>
          ))}

          <div className="flex gap-3">
            <div className="w-46">
              <TextInput
                placeholder="Other expense"
                value={otherName}
                onChange={(e) => setOtherName(e.target.value)}
                className="text-xs"
              />
            </div>

            <ExpenseActionRow
              amount={otherAmount}
              setAmount={setOtherAmount}
              onCameraClick={() => onCameraClick("OTHER")}
              onAdd={() => onAdd("OTHER")}
              hasImage={otherImages.length > 0}
              onRemoveImage={() => onRemoveImage(0)} // remove first image as example
            />
          </div>
        </>
      )}
    </div>
  );
};

export default OtherExpense;
