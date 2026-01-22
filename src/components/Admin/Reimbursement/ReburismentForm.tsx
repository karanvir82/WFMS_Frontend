"use client";
interface CreateClaimFormProps {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  setExpenseType: React.Dispatch<
    React.SetStateAction<"LOCAL" | "OUTSTATION" | null>
  >;
  onReset?: () => void; // Add reset handler
}
type SiteMode = "SINGLE" | "MULTIPLE";
type ExpenseItem = {
  amount: number;
  image?: string | null;

  // travel specific
  from?: string;
  to?: string;
  travelWith?: string;
  mode?: string;
  typeName?: string;
};
interface Option {
  label: string;
  value: string;
}
import { useState, useEffect } from "react"; // Add useEffect
import { FormField } from "@/components/common/FormField/FormField";
import { TextInput } from "@/components/common/FormField/InputText";
import { MultiDatePicker } from "@/components/common/FormField/MultiDatePicker";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
import { ExpenseTypeCard } from "@/components/common/ExpenseTypeCard";
import { ExpenseAccordion } from "@/components/common/ExpenseAccordion";
import { Pencil, Image, Camera, X, CheckCircle } from "lucide-react";
import { Button } from "@/components/Admin/ui/button";
import {
  LOCAL_TRAVEL_MODES,
  OUTSTATION_TRAVEL_MODES,
} from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import { DateSummaryInput } from "@/components/common/dataSummaryInputField";

import { CameraModal } from "@/components/common/MediaUtility/CameraModal";
import { ConfirmationModal } from "@/components/common/Modal/ConfirmationModal";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";

import { useSite } from "@/hooks/useSite";
import { Site } from "@/types/site";
// Import CameraModal

type ExpenseSection = "TRAVEL" | "HOTEL" | "DA" | "OTHER" | null;
type ExpenseType = "LOCAL" | "OUTSTATION" | null;

const CreateClaimForm: React.FC<CreateClaimFormProps> = ({
  expenseType,
  setExpenseType,
  onReset,
}) => {
  const [activeSection, setActiveSection] = useState<ExpenseSection>(null);

  // ✅ lifted state
  const [selectedDates, setSelectedDates] = useState<string>("");

  const [siteMode, setSiteMode] = useState<SiteMode>("SINGLE");
  const [selectedSite, setSelectedSite] = useState<string>(""); // single
  const [selectedSites, setSelectedSites] = useState<string[]>([]); // multiple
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
  // HOTEL
  const [hotelAmount, setHotelAmount] = useState("");
  const [otherName, setOtherName] = useState("");

  // DA
  const [daAmount, setDaAmount] = useState("");

  // OTHER
  const [lastExpenseType, setLastExpenseType] = useState<ExpenseType>(null);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingExpenseType, setPendingExpenseType] =
    useState<ExpenseType>(null);
  const [previousExpenseType, setPreviousExpenseType] =
    useState<ExpenseType>(null);
  const [remarks, setRemarks] = useState("");

  const [otherAmount, setOtherAmount] = useState("");

  // Add a new state for purpose
  const [selectedPurpose, setSelectedPurpose] = useState<string>("");

  // Define purpose options
  const purposeOptions: Option[] = [
    { label: "MRN", value: "MRN" },
    { label: "MIN", value: "MIN" },
    { label: "Billing", value: "Billing" },
  ];
  const {
    data: siteResponse,
    isLoading: isLoadingSite,
    error: siteError,
  } = useSite({
    is_all: true,
  });

  const siteOptions: Option[] =
    siteResponse?.data?.sites?.map((site: Site) => ({
      label: site.name,
      value: site.name,
    })) ?? [];
  // Reset function
  const resetForm = () => {
    setTravelMode("");
    setActiveSection(null);
    setRemarks("");
    setTravelEntries([]);
    setHotelEntries([]);
    setDaEntries([]);
    setOtherEntries([]);
    setOtherName("");
    setTravelAmount("");
    setTravelFrom("");
    setTravelTo("");
    setTravelWith("");
    setTravelImage(null);

    setHotelAmount("");
    setHotelImage(null);

    setDaAmount("");
    setDaImage(null);

    setOtherAmount("");
    setOtherImage(null);
  };
  const handleExpenseTypeSelect = (type: ExpenseType) => {
    if (!canSelectExpenseType) return;

    // If user had already worked on another expense type
    if (lastExpenseType && lastExpenseType !== type) {
      setPreviousExpenseType(lastExpenseType);
      setPendingExpenseType(type);
      setShowConfirmModal(true);
      return;
    }

    setExpenseType(type);
    setLastExpenseType(type);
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

        setTravelFrom(travelTo);
        setTravelTo("");
        setTravelWith("");
        setTravelMode("");
        setTravelImage(null);

        break;
      }

      case "HOTEL": {
        console.log("handleAddExpense: HOTEL", { hotelAmount, hotelImage });
        if (!hotelAmount) return;

        setHotelEntries((prev) => [
          ...prev,
          {
            amount: Number(hotelAmount),
            image: hotelImage,
          },
        ]);

        setHotelAmount("");
        setHotelImage(null);
        break;
      }

      case "DA": {
        console.log("handleAddExpense: DA", { daAmount, daImage });
        if (!daAmount) return;

        setDaEntries((prev) => [
          ...prev,
          {
            amount: Number(daAmount),
            image: daImage,
          },
        ]);

        setDaAmount("");
        setDaImage(null);
        break;
      }

      case "OTHER": {
        if (!otherAmount || !otherName.trim()) return; // Require name and amount

        setOtherEntries((prev) => [
          ...prev,
          {
            amount: Number(otherAmount),
            image: otherImage,
            // Store the name of other expense in a new property, e.g. "typeName"
            typeName: otherName.trim(),
          } as ExpenseItem & { typeName: string },
        ]);

        setOtherAmount("");
        setOtherImage(null);
        setOtherName(""); // Clear name input too
        break;
      }

      default:
        return;
    }
  };

  // Add functionality to open camera modal and capture image for Travel section
  const handleCameraClick = (section: ExpenseSection) => {
    setCurrentCameraSection(section);
    setIsCameraOpen(true);
  };

  const siteSummary: string[] =
    siteMode === "SINGLE"
      ? selectedSite
        ? [selectedSite]
        : []
      : selectedSites;

  const hasSite = siteSummary.length > 0;

  const canSelectExpenseType = selectedDates.length > 0 && hasSite;

  return (
    <div className="space-y-3 mt-8">
      {/* DATE */}
      <FormField label="Date">
        {!expenseType ? (
          // <MultiDatePicker value={selectedDates} onChange={setSelectedDates} />
          <TextInput
            type="date"
            placeholder="Select Date"
            value={selectedDates}
            onChange={(e) => setSelectedDates(e.target.value)}
          />
        ) : (
          <TextInput value={selectedDates} />
        )}
      </FormField>

      {/* SITE */}
      <div className="flex items-center gap-2">
        <span
          role="button"
          tabIndex={0}
          onClick={() => {
            setSiteMode("SINGLE");
            setSelectedSites([]); // reset multi
          }}
          className={`text-sm font-normal cursor-pointer ${
            siteMode === "SINGLE" ? "text-black " : "text-gray-9"
          }`}
        >
          Site
        </span>

        <span className="text-sm text-black">|</span>

        <span
          role="button"
          tabIndex={0}
          onClick={() => {
            setSiteMode("MULTIPLE");
            setSelectedSite(""); // reset single
          }}
          className={`text-sm font-normal cursor-pointer ${
            siteMode === "MULTIPLE" ? "text-black" : "text-gray-9"
          }`}
        >
          Multiple Site
        </span>
      </div>

      {!expenseType ? (
        <>
          {siteMode === "SINGLE" && (
            <CustomSelect
              placeholder="Select Site"
              value={selectedSite}
              options={siteOptions.map((s) => s.label)}
              onChange={setSelectedSite}
              className="w-1/3"
              isLoading={isLoadingSite}
            />
          )}

          {siteMode === "MULTIPLE" && (
            <div className="flex items-center gap-2">
              <div className="flex-1 -mt-1">
                <CustomSelect
                  placeholder="Purpose"
                  value={selectedPurpose}
                  options={purposeOptions.map((p) => p.label)}
                  onChange={(val) => setSelectedPurpose(val)}
                  className="w-1/2"
                />
              </div>
              <div className="flex-1">
                <MultiSelectDropdown
                  options={siteOptions}
                  value={selectedSites}
                  onChange={setSelectedSites}
                  placeholder="Select Sites"
                  isLoading={isLoadingSite}
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <DateSummaryInput dates={siteSummary} />
      )}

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
        <div className={`flex gap-6 justify-center py-2 `}>
          <ExpenseTypeCard
            label="Local Expense"
            active={expenseType === "LOCAL"}
            onClick={() => handleExpenseTypeSelect("LOCAL")}
            className={
              !canSelectExpenseType
                ? "opacity-50 cursor-not-allowed opacity-50 border-blue-light-7/50"
                : "border-blue-light-7"
            }
            icon={
              <Pencil
                size={20}
                className={`text-blue-light-7 ${!canSelectExpenseType ? "opacity-50 cursor-not-allowed" : ""} `}
              />
            }
          />
          <ExpenseTypeCard
            label="Outstation Expense"
            active={expenseType === "OUTSTATION"}
            onClick={() => handleExpenseTypeSelect("OUTSTATION")}
            className={
              !canSelectExpenseType
                ? "opacity-50 cursor-not-allowed opacity-50 border-blue-light-7/50"
                : "border-blue-light-7"
            }
            icon={
              <Pencil
                size={20}
                className={`text-blue-light-7 ${!canSelectExpenseType ? "opacity-50 cursor-not-allowed border-blue-light-7/50" : ""} `}
              />
            }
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
                <div className="py-1 bg-white">
                  {/* 🔼 ADDED ENTRIES (SHOW HERE) */}
                  {travelEntries.map((item, idx) => (
                    <div
                      key={idx}
                      className=" px-1 text-sm text-[#5c5c5c] mb-2"
                    >
                      <div className="flex items-center gap-2">
                        {/* From → To */}
                        <div>
                          {item.from} → {item.to}
                        </div>

                        {/* Divider */}
                        <div className="mx-2 select-none">|</div>

                        {/* Travel With (optional) */}
                        {item.travelWith && <div>{item.travelWith}</div>}

                        {/* Receipt Image */}
                        {item.image && (
                          <DownloadableImage
                            src={item.image}
                            fileName={`Hotel-receipt-${idx + 1}.png`}
                            className="w-4 h-4 rounded ml-3"
                          />
                        )}

                        {/* Spacer to push amount to right */}
                        <div className="flex-grow" />

                        {/* Amount */}
                        <div className="">₹ {item.amount}</div>
                      </div>

                      {/* Mode below, smaller and slightly muted */}
                      <div className="mt-1 ml-1 text-sm text-[#5c5c5c] ">
                        ({item.mode})
                      </div>
                    </div>
                  ))}

                  {/* ⬇️ INPUT ROW */}
                  <div className="items-center grid grid-cols-3 gap-1.5">
                    <CustomSelect
                      placeholder="Mode"
                      value={travelMode}
                      options={
                        expenseType === "LOCAL"
                          ? LOCAL_TRAVEL_MODES
                          : OUTSTATION_TRAVEL_MODES
                      }
                      onChange={setTravelMode}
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
                            leftIcon={
                              <Camera size={20} className="text-blue-light-7" />
                            }
                          />
                        ) : (
                          <div className="flex items-center  border border-green-500 text-green-600 pl-1 rounded  py-1 h-6">
                            <CheckCircle size={14} />
                            <span className=" ml-1 text-xs">Attached</span>

                            <Button
                              variant="cross"
                              size="xxs"
                              onClick={() => setTravelImage(null)}
                              className="p-0 h-auto text-red-500 hover:text-red-600"
                            >
                              <X size={14} />
                            </Button>
                          </div>
                        )}
                      </div>

                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleAddExpense("TRAVEL")}
                      >
                        Add
                      </Button>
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
                    <>
                      {/* added entries */}
                      {hotelEntries.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2 "
                        >
                          <div className="flex items-center">
                            <div>Hotel</div>
                            <div>
                              {" "}
                              {item.image && (
                                <DownloadableImage
                                  src={item.image}
                                  fileName={`Hotel-receipt-${idx + 1}.png`}
                                  className="w-3.5 h-3.5 mt-1 ml-3"
                                />
                              )}
                            </div>
                          </div>
                          <div className="flex  items-center">
                            ₹ {item.amount}
                          </div>
                        </div>
                      ))}

                      {/* input row */}
                      <ExpenseActionRow
                        amount={hotelAmount}
                        setAmount={setHotelAmount}
                        onCameraClick={() => handleCameraClick("HOTEL")}
                        onAdd={() => handleAddExpense("HOTEL")}
                        hasImage={!!hotelImage}
                        onRemoveImage={() => setHotelImage(null)}
                      />
                    </>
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
                <>
                  {/* added entries */}
                  {daEntries.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2"
                    >
                      <div className="flex items-center">
                        <div>DA</div>
                        <div>
                          {" "}
                          {item.image && (
                            <DownloadableImage
                              src={item.image}
                              fileName={`da-receipt-${idx + 1}.png`}
                              className="w-3.5 h-3.5 ml-3"
                            />
                          )}
                        </div>
                      </div>
                      <div className="flex  items-center">₹ {item.amount}</div>
                    </div>
                  ))}

                  {/* input row */}
                  <ExpenseActionRow
                    amount={daAmount}
                    setAmount={setDaAmount}
                    onCameraClick={() => handleCameraClick("DA")}
                    onAdd={() => handleAddExpense("DA")}
                    hasImage={!!daImage}
                    onRemoveImage={() => setDaImage(null)}
                  />
                </>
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
                <>
                  {/* added entries */}
                  {otherEntries.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between text-sm text-[#5c5c5c] my-2 px-2"
                    >
                      <div className="flex items-center">
                        <div> {item.typeName || "Other"}</div>
                        <div>
                          {" "}
                          {item.image && (
                            <DownloadableImage
                              src={item.image}
                              fileName={`Others-Recipt-${idx + 1}.png`}
                              className="w-3.5 h-3.5 mt-1 ml-3"
                            />
                          )}
                        </div>
                      </div>
                      <div className="flex text-[#5c5c5c] items-center">
                        ₹ {item.amount}
                      </div>
                    </div>
                  ))}

                  {/* input row */}
                  <div className="flex gap-3">
                    <div className="w-46">
                      <TextInput
                        placeholder="Other expense "
                        value={otherName}
                        onChange={(e) => setOtherName(e.target.value)}
                        className="text-xs" // take available space
                      />
                    </div>
                    <ExpenseActionRow
                      amount={otherAmount}
                      setAmount={setOtherAmount}
                      onCameraClick={() => handleCameraClick("OTHER")}
                      onAdd={() => handleAddExpense("OTHER")}
                      hasImage={!!otherImage}
                      onRemoveImage={() => setOtherImage(null)}
                    />{" "}
                  </div>
                </>
              )}
            </div>
          </FormField>

          <FormField label="Remarks">
            <TextInput
              placeholder="Enter remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </FormField>
        </>
      )}

      {/* Camera Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
      <ConfirmationModal
        isOpen={showConfirmModal}
        title="Change Expense Type?"
        message={`You already selected ${
          previousExpenseType === "LOCAL" ? "Local" : "Outstation"
        } expense. Switching will clear all entered data and move to ${
          pendingExpenseType === "LOCAL" ? "Local" : "Outstation"
        } expense.`}
        onCancel={() => {
          setShowConfirmModal(false);
          setPendingExpenseType(null);
        }}
        onConfirm={() => {
          resetForm();
          setExpenseType(pendingExpenseType);
          setLastExpenseType(pendingExpenseType);
          setShowConfirmModal(false);
          setPendingExpenseType(null);
        }}
      />
    </div>
  );
};

export default CreateClaimForm;
