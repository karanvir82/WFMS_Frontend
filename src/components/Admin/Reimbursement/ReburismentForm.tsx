"use client";
interface CreateClaimFormProps {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  setExpenseType: React.Dispatch<
    React.SetStateAction<"LOCAL" | "OUTSTATION" | null>
  >;
  onReset?: () => void; // Add reset handler
}
type ExpenseItem = {
  amount: number;
  image?: string | null;

  // travel specific
  from?: string;
  to?: string;
  travelWith?: string;
  mode?: string;
};

import { useState, useEffect } from "react"; // Add useEffect
import { FormField } from "@/components/common/FormField/FormField";
import { TextInput } from "@/components/common/FormField/InputText";
import { MultiDatePicker } from "@/components/common/FormField/MultiDatePicker";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
import { ExpenseTypeCard } from "@/components/common/ExpenseTypeCard";
import { ExpenseAccordion } from "@/components/common/ExpenseAccordion";
import { Pencil, Image, Camera } from "lucide-react";
import {
  LOCAL_TRAVEL_MODES,
  OUTSTATION_TRAVEL_MODES,
} from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import { DateSummaryInput } from "@/components/common/dataSummaryInputField";
import { ActionButton } from "@/components/common/Button";
import { CameraModal } from "@/components/common/MediaUtility/CameraModal";
// Import CameraModal

const siteOptions = [
  { label: "Site-101", value: "Site-101" },
  { label: "Site-102", value: "Site-102" },
  { label: "Site-103", value: "Site-103" },
  { label: "Site-104", value: "Site-104" },
  { label: "Site-105", value: "Site-105" },
];

type ExpenseSection = "TRAVEL" | "HOTEL" | "DA" | "OTHER" | null;
type ExpenseType = "LOCAL" | "OUTSTATION" | null;

const CreateClaimForm: React.FC<CreateClaimFormProps> = ({
  expenseType,
  setExpenseType,
  onReset,
}) => {
  const [activeSection, setActiveSection] = useState<ExpenseSection>(null);

  // ✅ lifted state
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [selectedSites, setSelectedSites] = useState<string[]>([]);
  const [travelMode, setTravelMode] = useState("");

  const [travelEntries, setTravelEntries] = useState<ExpenseItem[]>([]);
  const [hotelEntries, setHotelEntries] = useState<ExpenseItem[]>([]);
  const [daEntries, setDaEntries] = useState<ExpenseItem[]>([]);
  const [otherEntries, setOtherEntries] = useState<ExpenseItem[]>([]);

  // Camera state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [currentCameraSection, setCurrentCameraSection] =
    useState<ExpenseSection>(null);
  const [travelImage, setTravelImage] = useState<string | null>(null);
  const [hotelImage, setHotelImage] = useState<string | null>(null);
  const [daImage, setDaImage] = useState<string | null>(null);
  const [otherImage, setOtherImage] = useState<string | null>(null);
  const [travelAmount, setTravelAmount] = useState("");
  const [travelFrom, setTravelFrom] = useState("");
  const [travelTo, setTravelTo] = useState("");
  const [travelWith, setTravelWith] = useState("");

  // Reset function
  const resetForm = () => {
    setSelectedDates([]);
    setSelectedSites([]);
    setTravelMode("");
    setActiveSection(null);
  };
  const handleCameraCapture = (imageDataUrl: string) => {
    switch (currentCameraSection) {
      case "TRAVEL":
        setTravelImage(imageDataUrl);
        break;
      case "HOTEL":
        setHotelImage(imageDataUrl);
        break;
      case "DA":
        setDaImage(imageDataUrl);
        break;
      case "OTHER":
        setOtherImage(imageDataUrl);
        break;
    }
    setIsCameraOpen(false);
  };
  const handleAddExpense = (section: ExpenseSection) => {
    switch (section) {
      case "TRAVEL": {
        if (!travelAmount || !travelFrom || !travelTo || !travelMode) return;

        const entry: ExpenseItem = {
          amount: Number(travelAmount),
          from: travelFrom,
          to: travelTo,
          travelWith: travelWith || undefined,
          mode: travelMode,
          image: travelImage,
        };

        setTravelEntries((prev) => [...prev, entry]);

        // 🔄 CLEAR INPUTS FOR NEXT ENTRY
        setTravelAmount("");
        setTravelFrom("");
        setTravelTo("");
        setTravelWith("");
        setTravelMode("");
        setTravelImage(null);

        break;
      }

      case "HOTEL": {
        setHotelEntries((prev) => [...prev, { amount: 0, image: hotelImage }]);
        setHotelImage(null);
        break;
      }

      case "DA": {
        setDaEntries((prev) => [...prev, { amount: 150, image: daImage }]);
        setDaImage(null);
        break;
      }

      case "OTHER": {
        setOtherEntries((prev) => [...prev, { amount: 0, image: otherImage }]);
        setOtherImage(null);
        break;
      }

      default:
        return;
    }
  };

  // Call reset when onReset prop changes (when form closes)
  useEffect(() => {
    if (onReset) {
      // You can call onReset when needed, or use it as a callback
      // For now, we'll use a separate reset mechanism
    }
  }, [onReset]);
  const canSelectExpenseType =
    selectedDates.length > 0 && selectedSites.length > 0;

  // Add functionality to open camera modal and capture image for Travel section
  const handleCameraClick = (section: ExpenseSection) => {
    setCurrentCameraSection(section);
    setIsCameraOpen(true);
  };

  return (
    <div className="space-y-3 mt-8">
      {/* DATE */}
      <FormField label="Date">
        {!expenseType ? (
          <MultiDatePicker value={selectedDates} onChange={setSelectedDates} />
        ) : (
          <DateSummaryInput dates={selectedDates} />
        )}
      </FormField>

      {/* SITE */}
      <FormField label="Site ID">
        {!expenseType ? (
          <MultiSelectDropdown
            options={siteOptions}
            value={selectedSites}
            onChange={setSelectedSites}
            placeholder="Select Site "
          />
        ) : (
          <DateSummaryInput dates={selectedSites} />
        )}
      </FormField>

      {/* CIRCLE */}
      {expenseType && (
        <FormField label="Circle">
          <TextInput value="PUNJAB" disabled />
        </FormField>
      )}

      {/* PROJECT */}
      <FormField label="Project">
        <TextInput value="NOKIA-PB-JIO-RF" disabled />
      </FormField>

      {/* EXPENSE TYPE */}
      {!expenseType && (
        <div className="flex gap-6 justify-center py-2">
          <ExpenseTypeCard
            label="Local Expense"
            active={expenseType === "LOCAL"}
            onClick={() => setExpenseType("LOCAL")}
            icon={<Pencil size={20} />}
          />
          <ExpenseTypeCard
            label="Outstation Expense"
            active={expenseType === "OUTSTATION"}
            onClick={() => setExpenseType("OUTSTATION")}
            icon={<Pencil size={20} />}
          />
        </div>
      )}

      {/* EXPENSE DETAILS */}
      {expenseType && (
        <>
          <FormField label="Expense Details">
            <div className="space-y-2">
              {/* TRAVEL */}
              <ExpenseAccordion
                title="Travel"
                active={activeSection === "TRAVEL"}
                onClick={() =>
                  setActiveSection(activeSection === "TRAVEL" ? null : "TRAVEL")
                }
              />

              {activeSection === "TRAVEL" && (
                <div className="py-2 bg-white space-y-2">
                  {/* 🔼 ADDED ENTRIES (SHOW HERE) */}
                  {travelEntries.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-gray-50 p-2 rounded"
                    >
                      <div className="text-sm">
                        <span className="font-medium">
                          {item.from} → {item.to}
                        </span>
                        {item.travelWith && (
                          <span className="text-gray-500">
                            {" "}
                            ({item.travelWith})
                          </span>
                        )}
                        <div className="text-xs text-gray-400">{item.mode}</div>
                      </div>

                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            className="w-10 h-10 rounded object-cover"
                          />
                        )}
                        <div className="font-semibold">₹ {item.amount}</div>
                      </div>
                    </div>
                  ))}

                  {/* ⬇️ INPUT ROW */}
                  <div className="items-center grid grid-cols-3 gap-2">
                    <CustomSelect
                      placeholder="Mode"
                      value={travelMode}
                      options={
                        expenseType === "LOCAL"
                          ? LOCAL_TRAVEL_MODES
                          : OUTSTATION_TRAVEL_MODES
                      }
                      onChange={setTravelMode}
                    />

                    <TextInput
                      type="number"
                      placeholder="Amount"
                      className="text-xs"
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
                      <ActionButton
                        className="px-2 py-1"
                        onClick={() => handleCameraClick("TRAVEL")}
                      >
                        <Camera className="text-blue-light-7 w-7 h-7" />
                      </ActionButton>

                      <ActionButton
                        className="bg-blue-light-7 text-white px-3 py-1 rounded"
                        onClick={() => handleAddExpense("TRAVEL")}
                      >
                        Add
                      </ActionButton>
                    </div>
                  </div>
                </div>
              )}

              {/* HOTEL */}
              {expenseType === "OUTSTATION" && (
                <>
                  <ExpenseAccordion
                    title="Hotel"
                    active={activeSection === "HOTEL"}
                    onClick={() =>
                      setActiveSection(
                        activeSection === "HOTEL" ? null : "HOTEL"
                      )
                    }
                  />
                  {activeSection === "HOTEL" && (
                    <ExpenseActionRow
                      onCameraClick={() => handleCameraClick("HOTEL")}
                      onAdd={() => handleAddExpense("HOTEL")}
                    />
                  )}
                </>
              )}

              {/* DA */}
              <ExpenseAccordion
                title="DA"
                rightLabel="(₹150)"
                active={activeSection === "DA"}
                onClick={() =>
                  setActiveSection(activeSection === "DA" ? null : "DA")
                }
              />

              {activeSection === "DA" && (
                <ExpenseActionRow
                  onCameraClick={() => handleCameraClick("DA")}
                  onAdd={() => handleAddExpense("DA")}
                />
              )}

              {/* OTHER */}
              <ExpenseAccordion
                title="Other"
                active={activeSection === "OTHER"}
                onClick={() =>
                  setActiveSection(activeSection === "OTHER" ? null : "OTHER")
                }
              />
              {activeSection === "OTHER" && (
                <ExpenseActionRow
                  onCameraClick={() => handleCameraClick("OTHER")}
                  onAdd={() => handleAddExpense("OTHER")}
                />
              )}
            </div>
          </FormField>

          <FormField label="Remarks">
            <TextInput placeholder="Enter remarks" />
          </FormField>
        </>
      )}

      {/* Camera Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </div>
  );
};

export default CreateClaimForm;
