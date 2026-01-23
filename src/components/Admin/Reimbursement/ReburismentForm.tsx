"use client";
import { useState, useEffect, useMemo } from "react";
import { FormField } from "@/components/common/FormField/FormField";
import { TextInput } from "@/components/common/FormField/InputText";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
import { Chip } from "@/components/common/FormField/Chip";
import { ExpenseTypeCard } from "@/components/common/ExpenseTypeCard";
import { ExpenseAccordion } from "@/components/common/ExpenseAccordion";
import { Pencil, Image, Camera, X, CheckCircle } from "lucide-react";
import { Button } from "@/components/Admin/ui/button";
import {
  LOCAL_TRAVEL_MODES,
  OUTSTATION_TRAVEL_MODES,
  Option,
  ExpenseItem,
  CreateClaimFormProps,
  purposeOptions,
  SiteMode,
  ExpenseSection,
  ExpenseType,
} from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { ExpenseActionRow } from "@/components/common/expenseActionRow";
import { DateSummaryInput } from "@/components/common/dataSummaryInputField";
import { CameraModal } from "@/components/common/MediaUtility/CameraModal";
import { ConfirmationModal } from "@/components/common/Modal/ConfirmationModal";
import DownloadableImage from "@/components/common/MediaUtility/DownLoadImage";
import { useSite } from "@/hooks/useSite";
import { Site } from "@/types/site";
import { set } from "date-fns";
import ClaimFooter from "./components/ClaimFooter";
import DAExpense from "./components/DAExpense";
import HotelExpense from "./components/HotelExpense";
import TravelExpense from "./components/TravelExpense";
import OtherExpense from "./components/OtherExpense";

const CreateClaimForm: React.FC<CreateClaimFormProps> = ({
  expenseType,
  setExpenseType,
  onCancel,
  onSubmit,
}) => {
  const [activeSection, setActiveSection] = useState<ExpenseSection>(null);
  const [selectedDates, setSelectedDates] = useState<string>("");
  const [siteMode, setSiteMode] = useState<SiteMode>("SINGLE");
  const [selectedSite, setSelectedSite] = useState<string>(""); // single
  const [selectedSites, setSelectedSites] = useState<(string | number)[]>([]);
  const [travelMode, setTravelMode] = useState("");
  const [travelEntries, setTravelEntries] = useState<ExpenseItem[]>([]);
  const [hotelEntries, setHotelEntries] = useState<ExpenseItem[]>([]);
  const [daEntries, setDaEntries] = useState<ExpenseItem[]>([]);
  const [otherEntries, setOtherEntries] = useState<ExpenseItem[]>([]);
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
  const [hotelAmount, setHotelAmount] = useState("");
  const [otherName, setOtherName] = useState("");
  const [daAmount, setDaAmount] = useState("");
  const [lastExpenseType, setLastExpenseType] = useState<ExpenseType>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingExpenseType, setPendingExpenseType] =
    useState<ExpenseType>(null);
  const [previousExpenseType, setPreviousExpenseType] =
    useState<ExpenseType>(null);
  const [remarks, setRemarks] = useState("");
  const [otherAmount, setOtherAmount] = useState("");
  const [selectedPurpose, setSelectedPurpose] = useState<string>("");

  const {
    data: siteResponse,
    isLoading: isLoadingSite,
    error: siteError,
  } = useSite({ is_all: true });

  const siteOptions: Option[] =
    siteResponse?.data?.sites?.map((site: Site) => ({
      label: site.name,
      value: site.id,
    })) ?? [];

  const siteLabelMap = useMemo(() => {
    const map: Record<string | number, string> = {};
    siteOptions.forEach((s) => {
      map[s.value] = s.label;
    });
    return map;
  }, [siteOptions]);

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
        if (!otherAmount || !otherName.trim()) return;
        setOtherEntries((prev) => [
          ...prev,
          {
            amount: Number(otherAmount),
            image: otherImage,
            typeName: otherName.trim(),
          } as ExpenseItem & { typeName: string },
        ]);
        setOtherAmount("");
        setOtherImage(null);
        setOtherName("");
        break;
      }

      default:
        return;
    }
  };

  const handleCameraClick = (section: ExpenseSection) => {
    setCurrentCameraSection(section);
    setIsCameraOpen(true);
  };

  const siteSummary =
    siteMode === "SINGLE"
      ? selectedSite
        ? [siteLabelMap[selectedSite]]
        : []
      : selectedSites.map((id) => siteLabelMap[id]);

  const hasValidSite =
    siteMode === "SINGLE" ? Boolean(selectedSite) : selectedSites.length > 0;

  const hasValidDate = siteMode === "SINGLE" ? Boolean(selectedDates) : true; // NOT required in MULTIPLE
  const canSelectExpenseType = hasValidSite && hasValidDate;

  const handlePurposeChange = (val: string) => {
    setSelectedPurpose(val);
    setSelectedSites([]);
  };

  const canSubmit =
    travelEntries.length > 0 ||
    hotelEntries.length > 0 ||
    daEntries.length > 0 ||
    otherEntries.length > 0;

  return (
    <div className="space-y-3 mt-8">
      <FormField label="Date">
        {!expenseType ? (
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
      {siteMode !== "SINGLE" && expenseType && (
        <FormField label="Purpose">
          <TextInput value={selectedPurpose} />
        </FormField>
      )}

      {/* SITE */}
      <div className="flex items-center gap-2">
        <span
          role="button"
          tabIndex={0}
          onClick={() => {
            if (expenseType) return;
            setSiteMode("SINGLE");
            setSelectedSites([]);
            setSelectedPurpose("");
          }}
          className={`text-sm font-normal  ${
            siteMode === "SINGLE" ? "text-black" : "text-gray-9"
          }${expenseType ? "cursor-not-allowed" : "cursor-pointer"}`}
        >
          Site
        </span>

        {!expenseType && <span className="text-sm text-black">|</span>}

        {!expenseType && (
          <span
            role="button"
            tabIndex={0}
            onClick={() => {
              if (expenseType) return;
              setSiteMode("MULTIPLE");
              setSelectedSite(""); // reset single
            }}
            className={`text-sm font-normal  ${
              siteMode === "MULTIPLE" ? "text-black" : "text-gray-9"
            } ${expenseType ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            Multiple Site
          </span>
        )}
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
            <div className="flex items-center gap-2 -mt-1">
              <div className="flex-1 -mt-1">
                <CustomSelect
                  placeholder="Purpose"
                  value={selectedPurpose}
                  options={purposeOptions.map((p) => p.label)}
                  onChange={handlePurposeChange}
                  className="w-1/2"
                />
              </div>

              <div className="flex-1 -mt-1">
                <MultiSelectDropdown
                  options={siteOptions}
                  value={selectedSites}
                  onChange={setSelectedSites}
                  placeholder={
                    selectedPurpose ? "Select Sites" : "Select purpose first"
                  }
                  disabled={!selectedPurpose}
                  isLoading={isLoadingSite}
                  renderChips={false}
                />
              </div>
            </div>
          )}

          {siteMode === "MULTIPLE" &&
            selectedSites.length > 0 &&
            selectedPurpose && (
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedSites.map((site) => (
                  <Chip
                    key={site}
                    label={siteLabelMap[site]}
                    onRemove={() =>
                      setSelectedSites((prev) => prev.filter((s) => s !== site))
                    }
                  />
                ))}
              </div>
            )}
        </>
      ) : (
        <>
          {siteMode === "SINGLE" ? (
            <TextInput
              value={siteLabelMap[selectedSite] || selectedSite || ""}
              disabled
            />
          ) : (
            <DateSummaryInput dates={siteSummary} />
          )}
        </>
      )}

      {expenseType && (
        <FormField label="Circle">
          <TextInput value="PUNJAB" disabled />
        </FormField>
      )}

      <FormField label="Project">
        <TextInput value="NOKIA-PB-JIO-RF" disabled />
      </FormField>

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

      {expenseType && (
        <>
          <FormField label="Expense Details">
            <div className="space-y-2">
              <ExpenseAccordion
                title="Travel"
                active={activeSection === "TRAVEL"}
                onClick={() =>
                  setActiveSection(activeSection === "TRAVEL" ? null : "TRAVEL")
                }
              />

              <TravelExpense
                expenseType={expenseType}
                activeSection={activeSection}
                travelEntries={travelEntries}
                travelMode={travelMode}
                travelAmount={travelAmount}
                travelFrom={travelFrom}
                travelTo={travelTo}
                travelWith={travelWith}
                travelImage={travelImage}
                setTravelMode={setTravelMode}
                setTravelAmount={setTravelAmount}
                setTravelFrom={setTravelFrom}
                setTravelTo={setTravelTo}
                setTravelWith={setTravelWith}
                handleAddExpense={handleAddExpense}
                handleCameraClick={handleCameraClick}
                onRemoveImage={() => setTravelImage(null)}
              />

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
                  <HotelExpense
                    activeSection={activeSection}
                    hotelEntries={hotelEntries}
                    hotelAmount={hotelAmount}
                    hotelImage={hotelImage}
                    setHotelAmount={setHotelAmount}
                    onCameraClick={handleCameraClick}
                    onAdd={handleAddExpense}
                    onRemoveImage={() => setHotelImage(null)}
                  />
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

              <DAExpense
                activeSection={activeSection}
                daEntries={daEntries}
                daAmount={daAmount}
                daImage={daImage}
                setDaAmount={setDaAmount}
                onCameraClick={handleCameraClick}
                onAdd={handleAddExpense}
                onRemoveImage={() => setDaImage(null)}
              />

              {/* OTHER */}

              <ExpenseAccordion
                title="Other"
                active={activeSection === "OTHER"}
                onClick={() =>
                  setActiveSection(activeSection === "OTHER" ? null : "OTHER")
                }
              />
              <OtherExpense
                activeSection={activeSection}
                otherEntries={otherEntries}
                otherName={otherName}
                otherAmount={otherAmount}
                otherImage={otherImage}
                setOtherName={setOtherName}
                setOtherAmount={setOtherAmount}
                onCameraClick={handleCameraClick}
                onAdd={handleAddExpense}
                onRemoveImage={() => setOtherImage(null)}
              />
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
      {/* Local footer moved into form (fixed at bottom of drawer) */}
      <ClaimFooter
        canSubmit={canSubmit}
        onCancel={onCancel}
        onSubmit={onSubmit}
      />
    </div>
  );
};
export default CreateClaimForm;
