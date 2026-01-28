"use client";
import { useState, useEffect, useMemo } from "react";
import { FormField } from "@/components/common/FormField/FormField";
import { TextInput } from "@/components/common/FormField/InputText";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
import { Chip } from "@/components/common/FormField/Chip";
import { ExpenseTypeCard } from "@/components/common/ExpenseTypeCard";
import { ExpenseAccordion } from "@/components/common/ExpenseAccordion";
import { Pencil } from "lucide-react";
import {
  Option,
  ExpenseItem,
  CreateClaimFormProps,
  purposeOptions,
  SiteMode,
  ExpenseSection,
  ExpenseType,
} from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { DateSummaryInput } from "@/components/common/dataSummaryInputField";
import { CameraModal } from "@/components/common/MediaUtility/CameraModal";
import { ConfirmationModal } from "@/components/common/Modal/ConfirmationModal";
import { useSite, useSitesByProject } from "@/hooks/useSite";
import { Site } from "@/types/site";
import ClaimFooter from "./components/ClaimFooter";
import DAExpense from "./components/DAExpense";
import HotelExpense from "./components/HotelExpense";
import TravelExpense from "./components/TravelExpense";
import OtherExpense from "./components/OtherExpense";
import { toast } from "sonner";
import { useCreateClaim, useSitesByDate } from "@/hooks/useReburismentForm";
import { useProject } from "@/hooks/useProject";
import { CreateClaimData } from "@/types/ReburismentForm";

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
const [travelImages, setTravelImages] = useState<File[]>([]);
const [hotelImages, setHotelImages] = useState<File[]>([]);
const [daImages, setDaImages] = useState<File[]>([]);
const [otherImages, setOtherImages] = useState<File[]>([]);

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
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null
  );

  const { data: siteByProjectResponse , isLoading:siteByProjkectLoading } = useSitesByProject(
    selectedProjectId || undefined
  );

  const siteOptionsByProject: Option[] = useMemo(() => {
  return (
    siteByProjectResponse?.data?.sites?.map((site: Site) => ({
      label: site.name,
      value: site.id,
    })) ?? []
  );
}, [siteByProjectResponse]);


  const { data: siteByDateResponse, isLoading: siteByDateLoading } =
    useSitesByDate(selectedDates);

  const siteOptionsByDate: Option[] =
    siteByDateResponse?.data?.sites?.map((site) => ({
      label: site.site_name,
      value: site.site_id,
    })) ?? [];

  const {
    data: projectsData,
    isLoading: isLoadingProjects,
    isError: isErrorProjects,
    error: projectError,
  } = useProject({ is_all: true });

  const projectOptions: Option[] = useMemo(() => {
    return (
      projectsData?.data?.projects?.map((project) => ({
        label: `${project.name} (${project.client.display_name})`,
        value: project.id, // 👈 number
      })) ?? []
    );
  }, [projectsData]);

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
    setTravelImages([]);
    setHotelAmount("");
    setHotelImages([]);
    setDaAmount("");
    setDaImages([]);
    setOtherAmount("");
    setOtherImages([]);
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

const handleCameraCapture = (file: File) => {
  switch (currentCameraSection) {
    case "TRAVEL":
      setTravelImages(prev => [...prev, file]);
      break;
    case "HOTEL":
      setHotelImages(prev => [...prev, file]);
      break;
    case "DA":
      setDaImages(prev => [...prev, file]);
      break;
    case "OTHER":
      setOtherImages(prev => [...prev, file]);
      break;
  }
};



const handleAddExpense = (section: ExpenseSection) => {
  switch (section) {
    case "TRAVEL": {
      if (!travelAmount || !travelFrom || !travelTo || !travelMode) {
        toast.error("Please fill all travel details");
        return;
      }

      if (travelImages.length === 0) {
        toast.error("Please attach at least one receipt/image for travel");
        return;
      }

      const entry: ExpenseItem = {
        amount: Number(travelAmount),
        from: travelFrom,
        to: travelTo,
        travelWith: travelWith || undefined,
        mode: travelMode,
        image: travelImages,
      };

      setTravelEntries((prev) => [...prev, entry]);
      setTravelAmount("");
      setTravelFrom(travelTo);
      setTravelTo("");
      setTravelWith("");
      setTravelMode("");
      setTravelImages([]);
      break;
    }

    case "HOTEL": {
      if (!hotelAmount) {
        toast.error("Please enter hotel amount");
        return;
      }

      if (hotelImages.length === 0) {
        toast.error("Please attach at least one receipt/image for hotel");
        return;
      }

      setHotelEntries((prev) => [
        ...prev,
        { amount: Number(hotelAmount), image: hotelImages },
      ]);
      setHotelAmount("");
      setHotelImages([]);
      break;
    }

    case "DA": {
      if (!daAmount) {
        toast.error("Please enter DA amount");
        return;
      }

      if (daImages.length === 0) {
        toast.error("Please attach at least one receipt/image for DA");
        return;
      }

      setDaEntries((prev) => [
        ...prev,
        { amount: Number(daAmount), image: daImages },
      ]);
      setDaAmount("");
      setDaImages([]);
      break;
    }

    case "OTHER": {
      if (!otherAmount || !otherName.trim()) {
        toast.error("Please enter category and amount for other expense");
        return;
      }

      if (otherImages.length === 0) {
        toast.error("Please attach at least one receipt/image for other expense");
        return;
      }

      setOtherEntries((prev) => [
        ...prev,
        { typeName: otherName.trim(), amount: Number(otherAmount), image: otherImages },
      ]);
      setOtherAmount("");
      setOtherName("");
      setOtherImages([]);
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

  const removeTravelEntry = (idx: number) => {
    setTravelEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeHotelEntry = (idx: number) => {
    setHotelEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeDaEntry = (idx: number) => {
    setDaEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeOtherEntry = (idx: number) => {
    setOtherEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const today = new Date().toISOString().split("T")[0];

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value > today) {
      toast.info("Future date is not allowed");
      return;
    }
    setSelectedDates(value);
  };
const siteLabelMap = useMemo(() => {
  const map: Record<string | number, string> = {};
  
  // From sites fetched by date
  siteOptionsByDate.forEach((site) => {
    map[site.value] = site.label;
  });

  // From sites fetched by project
  siteOptionsByProject.forEach((site) => {
    map[site.value] = site.label;
  });

  return map;
}, [siteOptionsByDate, siteOptionsByProject]);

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
const { mutate: createClaim, isPending } = useCreateClaim();

const handleSubmit = () => {
  if (!canSubmit || isPending) return;

  if (!selectedDates) {
    toast.error("Please select a date");
    return;
  }

  const formData = new FormData();
  const allFiles: File[] = [];
  const expenses: any[] = [];

  /**
   * Helper to process expense entries
   */
  const processExpense = (
    entries: ExpenseItem[],
    type: "travelling" | "hotel" | "DA" | "others"
  ) => {
    entries.forEach((e) => {
      // collect all files
      e.image?.forEach((file) => {
        allFiles.push(file);
      });

      const expense: any = {
        expense_type: type,
        amount: e.amount,
        file_field: "files", // ✅ backend expects STRING
      };

      // travel specific fields
      if (type === "travelling") {
        expense.travel_mode = e.mode;
        expense.start_location = e.from;
        expense.end_location = e.to;

        if (e.travelWith) {
          expense.travelling_with = [{ id: 0, name: e.travelWith }];
        }
      }

      // other expense category
      if (type === "others") {
        expense.category = e.typeName;
      }

      expenses.push(expense);
    });
  };

  // Process all expense types
  processExpense(travelEntries, "travelling");
  processExpense(hotelEntries, "hotel");
  processExpense(daEntries, "DA");
  processExpense(otherEntries, "others");

  /**
   * Final payload as backend expects
   */
  const payload: CreateClaimData = {
    date: selectedDates,
    type: siteMode === "SINGLE" ? "single_site" : "multiple_site",
    claim_category: expenseType === "LOCAL" ? "local" : "outstation",
    sites:
      siteMode === "SINGLE"
        ? [Number(selectedSite)]
        : selectedSites.map(Number),
    project_id: selectedProjectId ?? 0,
    purpose: selectedPurpose || "",
    circle_id: 1,
    expenses,
    remarks: remarks || "",
  };

  // Attach JSON payload
  formData.append("data", JSON.stringify(payload));

  // Attach all files under SAME key
  allFiles.forEach((file) => {
    formData.append("files", file);
  });

  // API call
  createClaim(formData, {
    onSuccess: () => {
      toast.success("Claim submitted successfully");
      // onSubmit?.();
    },
    onError: () => {
      toast.error("Failed to submit claim");
    },
  });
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
            max={today}
            value={selectedDates}
            onChange={handleDateChange}
          />
        ) : (
          <TextInput value={selectedDates} />
        )}
      </FormField>

      {siteMode === "MULTIPLE" && (
        <FormField label="Project">
          <CustomSelect
            placeholder="Select Project"
            value={selectedProjectId}
            options={projectOptions}
            onChange={(val) => setSelectedProjectId(val as number)}
            className="w-1/3"
            isLoading={isLoadingProjects}
          />
        </FormField>
      )}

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
  className={`text-sm font-normal ${
    siteMode === "SINGLE" ? "text-black" : "text-gray-400"
  } ${expenseType ? "cursor-not-allowed text-black" : "cursor-pointer"}`}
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
              placeholder={selectedDates ? "Select Sites" : "Select Date first"}
              value={selectedSite}
              options={siteOptionsByDate}
              onChange={(val) => setSelectedSite(val as string)}
              className="w-1/3 -mt-1.5"
              isLoading={siteByDateLoading}
              disabled={!selectedDates}
            />
          )}

          {siteMode === "MULTIPLE" && (
            <div className="flex items-center gap-2 -mt-1">
              <div className="flex-1 -mt-1">
                <CustomSelect
                  placeholder={
                    selectedProjectId
                      ? "Select Purpose"
                      : "Select project first"
                  }
                  value={selectedPurpose}
                  options={purposeOptions}
                  onChange={(val) => setSelectedPurpose(val as string)}
                  className="w-1/2 -mt-1"
                  disabled={!selectedProjectId}
                />
              </div>

              <div className="flex-1 -mt-2">
                <MultiSelectDropdown
                  options={siteOptionsByProject}
                  value={selectedSites}
                  onChange={setSelectedSites}
                  placeholder={
                    selectedPurpose ? "Select Sites" : "Select purpose first"
                  }
                  disabled={!selectedPurpose}
                  isLoading={siteByDateLoading}
                  renderChips={false}
                />
              </div>
            </div>
          )}

          {siteMode === "MULTIPLE" &&
            selectedSites.length > 0 &&
            selectedPurpose && (
              <div className=" flex gap-2">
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
        <div className="-mt-2">
          {siteMode === "SINGLE" ? (
            <TextInput
              value={siteLabelMap[selectedSite] || selectedSite || ""}
              disabled
              className="-mt-2"
            />
          ) : (
            <DateSummaryInput dates={siteSummary} className="-mt-2" />
          )}
        </div>
      )}

      {expenseType && (
        <FormField label="Circle">
          <TextInput value="PUNJAB" disabled />
        </FormField>
      )}
      {siteMode === "SINGLE" && (
        <FormField label="Project">
          <TextInput value="NOKIA-PB-JIO-RF" disabled />
        </FormField>
      )}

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
               travelImages={travelImages}
  onRemoveImage={() => setTravelImages([])}
                setTravelMode={setTravelMode}
                setTravelAmount={setTravelAmount}
                setTravelFrom={setTravelFrom}
                setTravelTo={setTravelTo}
                setTravelWith={setTravelWith}
                handleAddExpense={handleAddExpense}
                handleCameraClick={handleCameraClick}
               
                onRemoveEntry={removeTravelEntry}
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
                  
                    setHotelAmount={setHotelAmount}
                    onCameraClick={handleCameraClick}
                    onAdd={handleAddExpense}
                     hotelImages={hotelImages}
  onRemoveImage={() => setHotelImages([])}


                    onRemoveEntry={removeHotelEntry}
                  />
                </>
              )}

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
               
                setDaAmount={setDaAmount}
                onCameraClick={handleCameraClick}
                onAdd={handleAddExpense}
               daImages={daImages}
  onRemoveImage={() => setDaImages([])}

                onRemoveEntry={removeDaEntry}
              />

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
               
                setOtherName={setOtherName}
                setOtherAmount={setOtherAmount}
                onCameraClick={handleCameraClick}
                onAdd={handleAddExpense}
              otherImages={otherImages}
  onRemoveImage={() => setOtherImages([])}

                onRemoveEntry={removeOtherEntry}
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

 <ClaimFooter
  canSubmit={canSubmit && !isPending}
  onCancel={onCancel}
  onSubmit={handleSubmit}
/>

    </div>
  );
};
export default CreateClaimForm;
