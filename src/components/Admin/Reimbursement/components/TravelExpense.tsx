"use client";
import React from "react";
import { ExpenseItem, ExpenseSection } from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { TextInput } from "@/components/common/FormField/InputText";
import { Button } from "@/components/Admin/ui/button";
import { Camera, CheckCircle, X } from "lucide-react";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";
import { LOCAL_TRAVEL_MODES, OUTSTATION_TRAVEL_MODES } from "@/types/travelMode";

interface Props {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  activeSection: ExpenseSection;
  travelEntries: ExpenseItem[];
  travelMode: string;
  travelAmount: string;
  travelFrom: string;
  travelTo: string;
  travelWith: string;
  travelImage: string | null;
  setTravelMode: (v: string) => void;
  setTravelAmount: (v: string) => void;
  setTravelFrom: (v: string) => void;
  setTravelTo: (v: string) => void;
  setTravelWith: (v: string) => void;
  handleAddExpense: (section: ExpenseSection) => void;
  handleCameraClick: (section: ExpenseSection) => void;
  onRemoveImage: () => void;
  onRemoveEntry?: (index: number) => void;
}

const TravelExpense: React.FC<Props> = ({
  expenseType,
  activeSection,
  travelEntries,
  travelMode,
  travelAmount,
  travelFrom,
  travelTo,
  onRemoveEntry,
  travelWith,
  travelImage,
  setTravelMode,
  setTravelAmount,
  setTravelFrom,
  setTravelTo,
  setTravelWith,
  handleAddExpense,
  handleCameraClick,
  onRemoveImage
}) => {
  return (
    <div>
      {activeSection === "TRAVEL" && (
        <div className="py-1 bg-white">
          {travelEntries.map((item, idx) => (
            <div key={idx} className=" px-1 text-sm text-[#5c5c5c] mb-2">
              <div className="flex items-center gap-2">
                <div>
                  {item.from} → {item.to}
                </div>
                <div className="mx-2 select-none">|</div>
                {item.travelWith && <div>{item.travelWith}</div>}
                {item.image && (
                  <DownloadableImage
                    src={item.image}
                    fileName={`Hotel-receipt-${idx + 1}.png`}
                    className="w-4 h-4 rounded ml-3"
                  />
                )}
                <div className="flex-grow" />
                <div className="">₹ {item.amount}</div>
                <button
                  type="button"
                  onClick={() => onRemoveEntry?.(idx)}
                  className="ml-2 text-red-500 hover:text-red-600"
                  aria-label={`Remove travel entry ${idx + 1}`}
                >
                  ✕
                </button>
              </div>
              <div className="mt-1 ml-1 text-sm text-[#5c5c5c] ">({item.mode})</div>
            </div>
          ))}

          <div className="items-center grid grid-cols-3 gap-1.5">
            <CustomSelect
              placeholder="Mode"
              value={travelMode}
              options={
                expenseType === "LOCAL"
                  ? LOCAL_TRAVEL_MODES
                  : OUTSTATION_TRAVEL_MODES
              }
             onChange={(val) => setTravelMode(val as string)}

              className="w-full"
            />

            <TextInput
              type="number"
              placeholder="Amount"
              value={travelAmount}
              onChange={(e) => setTravelAmount(e.target.value)}
            />

            <TextInput
              placeholder="Travel with"
              value={travelWith}
              onChange={(e) => setTravelWith(e.target.value)}
            />

            <TextInput
              placeholder="from"
              value={travelFrom}
              onChange={(e) => setTravelFrom(e.target.value)}
            />

            <TextInput
              placeholder="to"
              value={travelTo}
              onChange={(e) => setTravelTo(e.target.value)}
            />

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {!travelImage ? (
                  <Button
                    variant="cross"
                    size="xs"
                    onClick={() => handleCameraClick("TRAVEL")}
                    leftIcon={<Camera size={20} className="text-blue-light-7" />}
                  />
                ) : (
                    <div className="flex items-center  border border-green-500 text-green-600 pl-1 rounded  py-1 h-6">
          <CheckCircle size={14} />
          <span className=" ml-1 text-xs">Attached</span>

          <Button
            variant="cross"
            size="xxs"
            onClick={onRemoveImage}
            className="p-0 h-auto text-red-500 hover:text-red-600"
          >
            <X size={14} />
          </Button>
        </div>
                )}
              </div>

              <Button variant="secondary" size="xs" onClick={() => handleAddExpense("TRAVEL")}>Add</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TravelExpense;
