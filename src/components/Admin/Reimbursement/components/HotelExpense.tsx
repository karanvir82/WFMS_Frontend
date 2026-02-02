"use client";
import React from "react";
import { ExpenseItem, ExpenseSection } from "@/types/travelMode";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";

interface Props {
  activeSection: ExpenseSection;
  hotelEntries: ExpenseItem[];
  hotelAmount: string;
  hotelImages: File[]; // ✅ now array
  setHotelAmount: (v: string) => void;
  onCameraClick: (s: ExpenseSection) => void;
  onAdd: (s: ExpenseSection) => void;
  onRemoveImage: (index: number) => void; // updated to remove specific image
  onRemoveEntry?: (index: number) => void;
}

const HotelExpense: React.FC<Props> = ({
  activeSection,
  hotelEntries,
  hotelAmount,
  hotelImages,
  setHotelAmount,
  onCameraClick,
  onAdd,
  onRemoveImage,
  onRemoveEntry
}) => {
  return (
    <div>
      {activeSection === "HOTEL" && (
        <>
          {hotelEntries.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2 ">
              <div className="flex items-center gap-2">
                <div>Hotel</div>
                <div className="flex gap-1 ml-2">
                  {item.image?.map((img, i) => (
                    <DownloadableImage
                      key={i}
                      src={URL.createObjectURL(img)}
                      fileName={`hotel-receipt-${idx + 1}-${i + 1}.png`}
                      className="w-4 h-4 ml-3"
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center">₹ {item.amount}</div>

              <button
                type="button"
                onClick={() => onRemoveEntry?.(idx)}
                className="ml-2 text-red-500 hover:text-red-600"
                aria-label={`Remove hotel entry ${idx + 1}`}
              >
                ✕
              </button>
            </div>
          ))}

          <ExpenseActionRow
            amount={hotelAmount}
            setAmount={setHotelAmount}
            onCameraClick={() => onCameraClick("HOTEL")}
            onAdd={() => onAdd("HOTEL")}
            hasImage={hotelImages.length > 0}
            onRemoveImage={() => onRemoveImage(0)} // remove first image as example
          />
        </>
      )}
    </div>
  );
};

export default HotelExpense;
