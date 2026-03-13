"use client";
import { useState, useEffect, useMemo } from "react";
import { FormField } from "@/components/common/FormField/FormField";
import { TextInput } from "@/components/common/FormField/InputText";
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
import { CameraModal } from "@/components/common/MediaUtility/CameraModal";
import { ConfirmationModal } from "@/components/common/Modal/ConfirmationModal";
import { useSitesByProject } from "@/hooks/useSite";
import { Site } from "@/types/site";
import ClaimFooter from "./components/ClaimFooter";
import DAExpense from "./components/DAExpense";
import HotelExpense from "./components/HotelExpense";
import TravelExpense from "./components/TravelExpense";
import OtherExpense from "./components/OtherExpense";
import { toast } from "sonner";
import { useCreateClaim, useSitesByDate } from "@/hooks/useReburismentForm";
import { useProject } from "@/hooks/useProject";
import { Sites } from "@/types/ReburismentForm";
import { useCirclesByProject } from "@/hooks/useCircle";
import { useEmployeesByCircle } from "@/hooks/useUser";
import SiteSelector from "./components/SiteSelector";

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
  const [payloadCircleCode, setPayloadCircleCode] = useState<string | null>(
    null
  );

  const [travelImages, setTravelImages] = useState<File[]>([]);
  const [hotelImages, setHotelImages] = useState<File[]>([]);
  const [daImages, setDaImages] = useState<File[]>([]);
  const [otherImages, setOtherImages] = useState<File[]>([]);

  const [travelAmount, setTravelAmount] = useState("");
  const [travelFrom, setTravelFrom] = useState("");
  const [travelTo, setTravelTo] = useState("");
  const [travelWith, setTravelWith] = useState<number | null>(null);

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

  const { data: siteByProjectResponse, isLoading: siteByProjkectLoading } =
    useSitesByProject(selectedProjectId || undefined);

  const siteOptionsByProject: Option[] = useMemo(() => {
    return (
      siteByProjectResponse?.data?.sites?.map((site: Site) => ({
        label: site.name,
        value: site.id,
      })) ?? []
    );
  }, [siteByProjectResponse]);

  // Store PO numbers for each site (MULTIPLE mode)
  const sitePOMap: Record<string | number, { id: number; number: string }[]> = useMemo(() => {
    const map: Record<string | number, { id: number; number: string }[]> = {};
    siteByProjectResponse?.data?.sites?.forEach((site: Site) => {
      map[site.id] = (site.po || []).map(po => ({ id: po.id, number: po.po_number }));
    });
    return map;
  }, [siteByProjectResponse]);

  // Store selected PO for each site
  const [selectedSitePO, setSelectedSitePO] = useState<Record<string | number, { id: number; number: string } | null>>({});

  // Handler for selecting PO for a site
  const handleSelectSitePO = (siteId: string | number, po: { id: number; number: string }) => {
    setSelectedSitePO(prev => ({ ...prev, [siteId]: po }));
  };

  const { data: siteByDateResponse, isLoading: siteByDateLoading } =
    useSitesByDate(selectedDates);

  const siteOptionsByDate: Option[] =
    siteByDateResponse?.data?.sites?.map((site) => ({
      label: site.site_name,
      value: site.site_id,
    })) ?? [];

  const { data: circleResponse, isLoading: isLoadingCircles } =
    useCirclesByProject(selectedProjectId ?? undefined);

  const circleOptions: Option[] = useMemo(() => {
    return (
      circleResponse?.data?.circles?.map((circle) => ({
        label: circle.code,
        value: circle.code, // ✅ store code for employees API
        // optional: keep id if needed elsewhere
      })) ?? []
    );
  }, [circleResponse]);

  

 

  const circleCodeToIdMap = useMemo(() => {
    const map: Record<string, number> = {};
    circleResponse?.data?.circles?.forEach((c) => {
      map[c.code] = c.id;
    });
    return map;
  }, [circleResponse]);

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
    setTravelWith(null);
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
        setTravelImages((prev) => [...prev, file]);
        break;
      case "HOTEL":
        setHotelImages((prev) => [...prev, file]);
        break;
      case "DA":
        setDaImages((prev) => [...prev, file]);
        break;
      case "OTHER":
        setOtherImages((prev) => [...prev, file]);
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
        setTravelWith(null);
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
          toast.error(
            "Please attach at least one receipt/image for other expense"
          );
          return;
        }

        setOtherEntries((prev) => [
          ...prev,
          {
            typeName: otherName.trim(),
            amount: Number(otherAmount),
            image: otherImages,
          },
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

  const siteByIdMap = useMemo(() => {
    const map = new Map<number, Sites>();

    siteByDateResponse?.data?.sites?.forEach((site) => {
      map.set(site.site_id, site);
    });

    return map;
  }, [siteByDateResponse]);

  const selectedSiteData =
    siteMode === "SINGLE" && selectedSite
      ? siteByIdMap.get(Number(selectedSite))
      : null;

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
  const { mutate: createClaim, isPending } = useCreateClaim(() => {
    resetForm(); // optional (clean UX)
    onCancel?.(); // 🔥 closes the form/modal/drawer
  });

  const handleSubmit = () => {
    if (!canSubmit || isPending) return;

    const formData = new FormData();

    let fileCounter = 1;

    const travelPayload: any[] = [];
    const daPayload: any[] = [];
    const hotelPayload: any[] = [];
    const otherPayload: any[] = [];

    const attachFiles = (files: File[]) => {
      const keys: { fileKey: string }[] = [];

      files.forEach((file) => {
        const key = `file_${fileCounter++}`;
        formData.append(key, file); // 🔥 real upload key
        keys.push({ fileKey: key }); // 🔥 same key in JSON
      });

      return keys;
    };

    travelEntries.forEach((e) => {
      travelPayload.push({
        travel_mode: e.mode,
        amount: e.amount,
        travelling_with: e.travelWith ? [{ id: e.travelWith }] : [],

        start_location: e.from,
        end_location: e.to,
        attachments: attachFiles(e.image || []),
      });
    });

    daEntries.forEach((e) => {
      daPayload.push({
        amount: e.amount,
        attachments: attachFiles(e.image || []),
      });
    });

    hotelEntries.forEach((e) => {
      hotelPayload.push({
        amount: e.amount,
        attachments: attachFiles(e.image || []),
      });
    });

    otherEntries.forEach((e) => {
      otherPayload.push({
        amount: e.amount,
        attachments: attachFiles(e.image || []),
      });
    });

    // Build site_id array for payload
    let siteIdPayload;
    if (siteMode === "SINGLE") {
      // Get work_site_id from siteByDateResponse
      const siteObj = siteByDateResponse?.data?.sites?.find(
        (s) => String(s.site_id) === String(selectedSite)
      );
      siteIdPayload = [
        {
          id: Number(selectedSite),
          work_site_id: siteObj?.work_site_id || undefined,
        },
      ];
    } else {
      // MULTIPLE: add purchase_order_ids from selectedSitePO
      siteIdPayload = selectedSites.map((siteId) => {
        const selectedPO = selectedSitePO[siteId];
        return {
          id: Number(siteId),
          purchase_order_ids: selectedPO
            ? [selectedPO.id]
            : sitePOMap[siteId]?.map((po) => po.id) || [],
        };
      });
    }

    const payload = {
      date: selectedDates,
      type: siteMode === "SINGLE" ? "single_site" : "multiple_site",
      ...(siteMode === "MULTIPLE" && { purpose: selectedPurpose || "" }),
      site_id: siteIdPayload,
      project_id:
        siteMode === "MULTIPLE"
          ? selectedProjectId
          : selectedSiteData?.project_id,

      expense_category: expenseType === "LOCAL" ? "local" : "outstation",
      circle_id:
        siteMode === "MULTIPLE"
          ? circleCodeToIdMap[payloadCircleCode!]
          : selectedSiteData?.circle_id,

      expense_type: {
        travel: travelPayload,
        da: daPayload,
        hotel: hotelPayload,
        other: otherPayload,
      },
      remarks,
    };
console.log("Final Claim Payload:", payload);
    formData.append("data", JSON.stringify(payload));

    createClaim(formData);
  };

  const activeCircleCode =
  siteMode === "SINGLE"
    ? selectedSiteData?.circle_code
    : payloadCircleCode;


     const { data: employeesResponse, isLoading: isLoadingEmployees } =
    useEmployeesByCircle(activeCircleCode ?? undefined, !!activeCircleCode);

  const employeeOptions: Option[] = useMemo(() => {
    return (
      employeesResponse?.data?.employees?.map((employee) => ({
        label: `${employee.name}`,
        value: employee.id, // 👈 number
      })) ?? []
    );
  }, [employeesResponse]);
  const canSubmit =
    (travelEntries.length > 0 ||
    hotelEntries.length > 0 ||
    daEntries.length > 0 ||
    otherEntries.length > 0 )&& activeCircleCode !== null;

  return (
    <div className="space-y-3 ">
      <FormField label="Date" required>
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
        <FormField label="Project" required>
          <CustomSelect
            placeholder="Select Project"
            value={selectedProjectId}
            options={projectOptions}
            onChange={(val) => {setSelectedProjectId(val as number)
              setSelectedSites([]);
              setSelectedPurpose("");

            }}
            className="w-1/3"
            isLoading={isLoadingProjects}
          />
        </FormField>
      )}

      {/* SITE SELECTOR SECTION */}
      <div className="space-y-2">
        <SiteSelector
          expenseType={expenseType}
          siteMode={siteMode}
          setSiteMode={setSiteMode}
          siteSummary={siteSummary}
          selectedSite={selectedSite}
          setSelectedProjectId={setSelectedProjectId || null}
          setSelectedSite={setSelectedSite}
          selectedSites={selectedSites}
          setSelectedSites={setSelectedSites}
          selectedPurpose={selectedPurpose}
          setSelectedPurpose={setSelectedPurpose}
          selectedProjectId={selectedProjectId || ""}
          siteOptions={siteMode === "SINGLE" ? siteOptionsByDate : siteOptionsByProject}
          isLoadingSite={siteMode === "SINGLE" ? siteByDateLoading : siteByProjkectLoading}
          siteLabelMap={siteLabelMap}
          selectedDates={selectedDates}
          sitePOMap={sitePOMap}
          selectedSitePO={selectedSitePO}
          onSelectSitePO={handleSelectSitePO}
          showDivider={true}
        />
      </div>

      {expenseType && (
        <FormField label="Circle" required>
          {siteMode === "MULTIPLE" ? (
            <CustomSelect
              placeholder="Select Circle"
              value={payloadCircleCode}
              options={circleOptions}
              onChange={(val) => setPayloadCircleCode(val as string)}
              isLoading={isLoadingCircles}
              className="w-1/3"
            />
          ) : (
            <TextInput value={selectedSiteData?.circle_code || ""} required disabled />
          )}
        </FormField>
      )}

      {siteMode === "SINGLE" && (
        <FormField label="Project" required>
          <TextInput value={selectedSiteData?.project_name || ""} disabled />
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
          <FormField label="Expense Details" required>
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
               payloadCircleCode={activeCircleCode || ""}

                travelWith={travelWith}
                setTravelWith={setTravelWith}
                travelImages={travelImages}
                employeeOptions={employeeOptions}
                isLoadingEmployees={isLoadingEmployees}
                setTravelMode={setTravelMode}
                setTravelAmount={setTravelAmount}
                setTravelFrom={setTravelFrom}
                setTravelTo={setTravelTo}
                handleAddExpense={handleAddExpense}
                handleCameraClick={handleCameraClick}
                onRemoveImage={() => setTravelImages([])}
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
