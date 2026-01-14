"use client";
interface CreateClaimFormProps {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  setExpenseType: React.Dispatch<
    React.SetStateAction<"LOCAL" | "OUTSTATION" | null>
  >;
  onReset?: () => void; // Add reset handler
}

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

  // Reset function
  const resetForm = () => {
    setSelectedDates([]);
    setSelectedSites([]);
    setTravelMode("");
    setActiveSection(null);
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
                <div className="py-2 bg-white">
                  <div className=" items-center grid grid-cols-3 gap-2">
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
                    />

                    <TextInput placeholder="Travel with" />
                    <TextInput placeholder="from " />
                    <TextInput placeholder="to " />
                    <div className="flex items-center gap-2">
                      <ActionButton className=" px-2 py-1">
                        <Camera className="text-blue-light-7 w-7 h-7" />
                      </ActionButton>

                      <ActionButton className="bg-blue-light-7 -ml-2 text-white px-3 py-1 rounded">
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
                  {activeSection === "HOTEL" && <ExpenseActionRow />}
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
                <div className="bg-white py-2">
                  <div className="flex items-center gap-1 text-sm mb-1 text-[#5c5c5c]">
                    <div className="flex items-center gap-1 text-sm">
                      {" "}
                      Food <Image className="w-3.5 h-3.5 cursor-pointer" />
                      <div>Rs 150</div>
                    </div>
                  </div>
                  <ExpenseActionRow />
                </div>
              )}

              {/* OTHER */}
              <ExpenseAccordion
                title="Other"
                active={activeSection === "OTHER"}
                onClick={() =>
                  setActiveSection(activeSection === "OTHER" ? null : "OTHER")
                }
              />
              {activeSection === "OTHER" && <ExpenseActionRow />}
            </div>
          </FormField>

          <FormField label="Remarks">
            <TextInput placeholder="Enter remarks" />
          </FormField>
        </>
      )}
    </div>
  );
};

export default CreateClaimForm;
