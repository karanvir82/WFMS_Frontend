"use client";
import React from "react";
import { ExpenseItem, ExpenseSection } from "@/types/travelMode";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";

interface Props {
  activeSection: ExpenseSection;
  hotelEntries: ExpenseItem[];
  hotelAmount: string;
  hotelImage: string | null;
  setHotelAmount: (v: string) => void;
  onCameraClick: (s: ExpenseSection) => void;
  onAdd: (s: ExpenseSection) => void;
  onRemoveImage: () => void;
  onRemoveEntry?: (index: number) => void;
}

const HotelExpense: React.FC<Props> = ({
  activeSection,
  hotelEntries,
  hotelAmount,
  hotelImage,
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
              <div className="flex items-center">
                <div>Hotel</div>
                <div>
                  {item.image && (
                    <DownloadableImage
                      src={item.image}
                      fileName={`Hotel-receipt-${idx + 1}.png`}
                      className="w-3.5 h-3.5 mt-1 ml-3"
                    />
                  )}
                </div>
              </div>
              <div className="flex  items-center">₹ {item.amount}</div>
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
            hasImage={!!hotelImage}
            onRemoveImage={onRemoveImage}
          />
        </>
      )}
    </div>
  );
};

export default HotelExpense;
