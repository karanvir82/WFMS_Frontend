"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { useCreatePurchaseOrder, useUpdatePurchaseOrder } from "@/hooks/usePO";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import TypeActivity from "../ComponentPO/TypeActivitySectionon";
import Header from "../ComponentPO/Header";
import POFormFields from "../ComponentPO/PoDetail";
import { useClient } from "@/hooks/useClient";
import { useProjectsByClient } from "@/hooks/useProject";
import { useCirclesByProject } from "@/hooks/useCircle";
import { useAuthSession } from "@/hooks/useAuthSession";
import { toast } from "sonner";
import { poFormHref } from "@/utils/breadCrumbsConstant";
import { useAllClients } from "@/hooks/useAllClients";
import ConfirmModal from "@/components/PO/ConfirmUnsavedModal";

interface POForm {
  client: string;
  circle: (string | number)[];
  project: string;
  is_milestone_po?: boolean;
  poDate: string;
  poNumber: string;
  poQuantity: string;
  poValue: string;
  location: string;
  validFrom: string;
  validTo: string;
  siteId: string;
  status: string;
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
}

interface Project {
  id: number;
  name: string;
}

interface Circle {
  id: number;
  code: string;
  name: string;
}

interface TypeActivityData {
  typeId: number;
  typeName: string;
  activities: {
    id: number;
    name: string;
    amount: number;
  }[];
  totalAmount: number;
}

export default function POFormPage() {
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<POForm>({
    client: "",
    circle: [],
    is_milestone_po: false,
    project: "",
    poDate: "",
    poNumber: "",
    poQuantity: "",
    poValue: "",
    location: "",
    validFrom: "",
    validTo: "",
    siteId: "",
    status: "",
  });

  const [selectedTypeActivities, setSelectedTypeActivities] = useState<
    Record<string, TypeActivityData>
  >({});
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | "">(
    "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeActivity, setShowTypeActivity] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const popStateHandlerRef = useRef<((e: PopStateEvent) => void) | null>(null);

  // View mode state
  const [isViewMode, setIsViewMode] = useState(false);

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingPoId, setEditingPoId] = useState<number | null>(null);

  // Duplicate mode state
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
  const [duplicateSourcePoId, setDuplicateSourcePoId] = useState<number | null>(
    null,
  );

  // Dirty form state
  const [isDirty, setIsDirty] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // ------------------- CLIENTS -------------------
  const {
    data: clientData,
    isLoading: isLoadingClient,
    error: clientError,
  } = useClient({ is_all: true });
  const clients: Client[] = clientData?.data?.clients || [];

  const selectedClientObj = clients.find((c) => c.company_name === form.client);

  // ------------------- PROJECTS -------------------
  const {
    data: projectData,
    isLoading: isLoadingProjects,
    error: projectError,
  } = useProjectsByClient(selectedClientObj?.id);

  const projects: Project[] = projectData?.data?.projects || [];

  const selectedProjectObj = projects.find((p) => p.name === form.project);

  // ------------------- CIRCLES -------------------
  const {
    data: circleData,
    isLoading: isLoadingCircles,
    error: circleError,
  } = useCirclesByProject(selectedProjectObj?.id);

  const circles: Circle[] = circleData?.data?.circles || [];
  const selectedCircleObj =
    Array.isArray(form.circle) && form.circle.length > 0
      ? circles.find(
          (c) => c.code === form.circle[0] || c.id === form.circle[0],
        )
      : undefined;

  // ------------------- MUTATIONS -------------------
  const { mutateAsync: createPurchaseOrderAsync } = useCreatePurchaseOrder();
  const { mutateAsync: updatePurchaseOrderAsync } = useUpdatePurchaseOrder();

  // ------------------- INITIALIZE VIEW, EDIT AND DUPLICATE MODES -------------------
  // ------------------- INITIALIZE VIEW, EDIT AND DUPLICATE MODES -------------------
  useEffect(() => {
    const viewData = sessionStorage.getItem("viewPOData");
    const viewMode = sessionStorage.getItem("isViewMode");
    const editData = sessionStorage.getItem("editPOData");
    const editMode = sessionStorage.getItem("isEditMode");
    const duplicateData = sessionStorage.getItem("duplicatePOData");
    const duplicateMode = sessionStorage.getItem("isDuplicateMode");

    // Handle View Mode (highest priority - should not be editable)
    if (viewMode === "true" && viewData) {
      try {
        const poData = JSON.parse(viewData);

        setIsViewMode(true);
        setShowTypeActivity(true);

        // Pre-fill form with existing PO data
        setForm({
          client: poData.client?.company_name || poData.client?.name || "",
          circle: Array.isArray(poData.circles) && poData.circles.length > 0
            ? poData.circles.map((c: any) => c.code ?? c.name ?? c.id)
            : poData.circle?.code
              ? [poData.circle.code]
              : poData.circle?.name
                ? [poData.circle.name]
                : [],
          project: poData.project?.name || "",
          poDate: poData.po_date || "",
          poNumber: poData.po_number || "",
          poQuantity: poData.quantity?.toString() || "",
          poValue: poData.po_value || "",
          location: poData.location || "",
          validFrom: poData.valid_from || "",
          validTo: poData.valid_to || "",
          siteId: poData.site_id || "",
          status: poData.status || "",
            is_milestone_po: poData.is_milestone_po || false,
        });

        // Pre-fill type activities with proper structure
        if (poData.types && Array.isArray(poData.types)) {
          const typesData: Record<string, TypeActivityData> = {};

          poData.types.forEach((type: any, index: number) => {
            const typeId = type.id || type.type_id || index;
            const typeName = type.name || type.type_name || `Type-${typeId}`;

            let activities = [];
            if (Array.isArray(type.activities)) {
              activities = type.activities.map(
                (act: any, actIndex: number) => ({
                  id: act.id || act.activity_id || actIndex,
                  name: act.name || act.activity_name || `Activity-${actIndex}`,
                  amount: act.amount || act.value || 0,
                }),
              );
            }

            typesData[typeName] = {
              typeId: typeId,
              typeName: typeName,
              activities: activities,
              totalAmount: activities.reduce(
                (sum: number, act: any) => sum + (act.amount || 0),
                0,
              ),
            };
          });

          setSelectedTypeActivities(typesData);
        }

        // Clean up session storage - BUT KEEP THE MODE FLAG!
        sessionStorage.removeItem("viewPOData");
        // DO NOT remove isViewMode here - it's needed for restoration
      } catch (error) {
        toast.error(`${error} - Failed to load PO data for viewing`);
      }
    }
    // Handle Edit Mode
    else if (editMode === "true" && editData) {
      try {
        const poData = JSON.parse(editData);

        setIsEditMode(true);
        setEditingPoId(poData.id);
        setShowTypeActivity(true);

        // Pre-fill form with existing PO data (including PO number)
        setForm({
          client: poData.client?.company_name || poData.client?.name || "",
          circle: Array.isArray(poData.circles) && poData.circles.length > 0
            ? poData.circles.map((c: any) => c.code ?? c.name ?? c.id)
            : poData.circle?.code
              ? [poData.circle.code]
              : poData.circle?.name
                ? [poData.circle.name]
                : [],
          project: poData.project?.name || "",
          poDate: poData.po_date || "",
          poNumber: poData.po_number || "", // Keep PO number for edit
          poQuantity: poData.quantity?.toString() || "",
          poValue: poData.po_value || "",
          location: poData.location || "",
          validFrom: poData.valid_from || "",
          validTo: poData.valid_to || "",
          siteId: poData.site_id || "",
          status: poData.status || "",
            is_milestone_po: poData.is_milestone_po || false,
        });

        // Pre-fill type activities with proper structure
        if (poData.types && Array.isArray(poData.types)) {
          const typesData: Record<string, TypeActivityData> = {};

          poData.types.forEach((type: any, index: number) => {
            const typeId = type.id || type.type_id || index;
            const typeName = type.name || type.type_name || `Type-${typeId}`;

            let activities = [];
            if (Array.isArray(type.activities)) {
              activities = type.activities.map(
                (act: any, actIndex: number) => ({
                  id: act.id || act.activity_id || actIndex,
                  name: act.name || act.activity_name || `Activity-${actIndex}`,
                  amount: act.amount || act.value || 0,
                }),
              );
            }

            typesData[typeName] = {
              typeId: typeId,
              typeName: typeName,
              activities: activities,
              totalAmount: activities.reduce(
                (sum: number, act: any) => sum + (act.amount || 0),
                0,
              ),
            };
          });

          setSelectedTypeActivities(typesData);
        }

        // Clean up session storage - BUT KEEP THE MODE FLAG!
        sessionStorage.removeItem("editPOData");
        // DO NOT remove isEditMode here - it's needed for restoration
      } catch (error) {
        toast.error(`${error} - Failed to load PO data for editing`);
      }
    }

    // Handle Duplicate Mode
    else if (duplicateMode === "true" && duplicateData) {
      try {
        const poData = JSON.parse(duplicateData);

        setIsDuplicateMode(true);
        setDuplicateSourcePoId(poData.id);
        setShowTypeActivity(true);

        // Pre-fill form with existing PO data but clear PO number
        setForm({
          client: poData.client?.company_name || poData.client?.name || "",
          circle: Array.isArray(poData.circles) && poData.circles.length > 0
            ? poData.circles.map((c: any) => c.code ?? c.name ?? c.id)
            : poData.circle?.code
              ? [poData.circle.code]
              : poData.circle?.name
                ? [poData.circle.name]
                : [],
          project: poData.project?.name || "",
          poDate: poData.po_date || "",
          poNumber: "", // EMPTY for duplicate!
          poQuantity: poData.quantity?.toString() || "",
          poValue: poData.po_value || "",
          location: poData.location || "",
          validFrom: poData.valid_from || "",
          validTo: poData.valid_to || "",
          siteId: poData.site_id || "",
          status: poData.status || "",
            is_milestone_po: poData.is_milestone_po || false,
        });

        // Pre-fill type activities (same structure as edit)
        if (poData.types && Array.isArray(poData.types)) {
          const typesData: Record<string, TypeActivityData> = {};

          poData.types.forEach((type: any, index: number) => {
            const typeId = type.id || type.type_id || index;
            const typeName = type.name || type.type_name || `Type-${typeId}`;

            let activities = [];
            if (Array.isArray(type.activities)) {
              activities = type.activities.map(
                (act: any, actIndex: number) => ({
                  id: act.id || act.activity_id || actIndex,
                  name: act.name || act.activity_name || `Activity-${actIndex}`,
                  amount: act.amount || act.value || 0,
                }),
              );
            }

            typesData[typeName] = {
              typeId: typeId,
              typeName: typeName,
              activities: activities,
              totalAmount: activities.reduce(
                (sum: number, act: any) => sum + (act.amount || 0),
                0,
              ),
            };
          });

          setSelectedTypeActivities(typesData);
        }

        // Clean up session storage - BUT KEEP THE MODE FLAG!
        sessionStorage.removeItem("duplicatePOData");
        // DO NOT remove isDuplicateMode here - it's needed for restoration
      } catch (error) {
        toast.error(`${error} - Failed to load PO data for duplication`);
      }
    }
  }, []);

  // Track if form is dirty
  useEffect(() => {
    const isAnyFieldFilled = Object.values(form).some((v) => v && v !== "");
    setIsDirty(isAnyFieldFilled);
  }, [form]);
  useEffect(() => {
    if (!isDirty) return;

    const onPopState = (e: PopStateEvent) => {
      e.preventDefault();
      setShowConfirmModal(true);
      window.history.pushState(null, "", window.location.href);
    };

    popStateHandlerRef.current = onPopState;

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [isDirty]);

  // =================== BLOCK REFRESH / TAB CLOSE ====================
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const handleConfirmLeave = () => {
    setShowConfirmModal(false);

    // Remove popstate listener before navigating
    if (popStateHandlerRef.current) {
      window.removeEventListener("popstate", popStateHandlerRef.current);
    }

    // Navigate to PO listing page
    router.push("/admin/po/PoTable");
  };

  const handleCancelLeave = () => {
    setShowConfirmModal(false);
  };
 
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    // Don't allow changes in view mode
    if (isViewMode) return;

    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (submitMessage) {
      setSubmitMessage("");
      setSubmitStatus("");
    }
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    if (isViewMode) return;
    setForm((prev) => ({ ...prev, [name]: checked }));
  };

  const handleClientChange = (clientName: string) => {
    if (isViewMode) return;

    setForm({
      client: clientName,
      project: "",
      circle: [],
      poDate: form.poDate,
      poNumber: form.poNumber,
      poQuantity: form.poQuantity,
      poValue: form.poValue,
      location: form.location,
      validFrom: form.validFrom,
      validTo: form.validTo,
      siteId: form.siteId,
      status: form.status,
    });
    setSelectedProject(null);
  };

  const handleProjectChange = (projectName: string) => {
    if (isViewMode) return;

    setForm((prev) => ({ ...prev, project: projectName, circle: [] }));
  };
  const handleCircleChange = (circleCodes: (string | number)[]) => {
    if (isViewMode) return;

    setForm((prev) => ({
      ...prev,
      circle: circleCodes,
    }));
  };

  const handleAddTypeActivity = () => {
    if (isViewMode) return;

    try {
      // Save form data
      sessionStorage.setItem("poFormData", JSON.stringify(form));
      sessionStorage.setItem(
        "selectedTypeActivities",
        JSON.stringify(selectedTypeActivities || {}),
      );
      sessionStorage.setItem("returnToPOForm", "true");

      // Clear all previous mode flags
      sessionStorage.removeItem("isEditMode");
      sessionStorage.removeItem("editPOId");
      sessionStorage.removeItem("editPOData");
      sessionStorage.removeItem("isDuplicateMode");
      sessionStorage.removeItem("duplicatePOId");
      sessionStorage.removeItem("duplicatePOData");
      sessionStorage.removeItem("isViewMode");
      sessionStorage.removeItem("viewPOData");

      // Set only the CURRENT active mode
      if (isEditMode && editingPoId) {
        sessionStorage.setItem("isEditMode", "true");
        sessionStorage.setItem("editPOId", editingPoId.toString());
      } else if (isDuplicateMode && duplicateSourcePoId) {
        sessionStorage.setItem("isDuplicateMode", "true");
        sessionStorage.setItem("duplicatePOId", duplicateSourcePoId.toString());

        // Also save the full duplicate source data for restoration
        const duplicateSourceData = {
          id: duplicateSourcePoId,
          client: form.client,
          circle: form.circle,
          project: form.project,
          poDate: form.poDate,
          poNumber: "", // Empty for duplicate
          poQuantity: form.poQuantity,
          poValue: form.poValue,
          location: form.location,
          validFrom: form.validFrom,
          validTo: form.validTo,
          siteId: form.siteId,
          status: form.status,
          types: Object.values(selectedTypeActivities),
        };
        sessionStorage.setItem(
          "duplicatePOData",
          JSON.stringify(duplicateSourceData),
        );
      } else if (isViewMode) {
        sessionStorage.setItem("isViewMode", "true");
      }
    } catch (err) {
      toast.error(`Failed to preserve PO form data: ${err}`);
    }

    router.push("/admin/type");
  };

  // ------------------- RESTORE SESSION DATA -------------------
  useEffect(() => {
    const returnToPO = sessionStorage.getItem("returnToPOForm");

    if (returnToPO) {
      const savedForm = sessionStorage.getItem("poFormData");
      const savedTypes = sessionStorage.getItem("selectedTypeActivities");

      // Check all mode flags - FIX: Also check for duplicatePOId
      const viewMode = sessionStorage.getItem("isViewMode");
      const editMode = sessionStorage.getItem("isEditMode");
      const editPoId = sessionStorage.getItem("editPOId");
      const duplicateMode = sessionStorage.getItem("isDuplicateMode");
      const duplicatePoId = sessionStorage.getItem("duplicatePOId");
      const duplicateData = sessionStorage.getItem("duplicatePOData");
      // Restore form data
      if (savedForm) {
        try {
          const parsed = JSON.parse(savedForm);

          setForm((prev) => ({ ...prev, ...parsed }));
        } catch (e) {
          toast.error(`Failed to parse saved PO form data: ${e}`);
        }
      }

      // Restore type activities
      if (savedTypes) {
        try {
          const parsedTypes = JSON.parse(savedTypes);

          setSelectedTypeActivities(parsedTypes);
        } catch (e) {
          toast.error(`Failed to parse saved selectedTypeActivities: ${e}`);
        }
      }

      // Reset ALL local states first
      setIsViewMode(false);
      setIsEditMode(false);
      setIsDuplicateMode(false);
      setEditingPoId(null);
      setDuplicateSourcePoId(null);

      // Determine which mode to restore - FIXED: Check both duplicateMode and duplicatePoId
      if (duplicateMode === "true" || duplicatePoId) {
        setIsDuplicateMode(true);
        if (duplicatePoId) {
          setDuplicateSourcePoId(parseInt(duplicatePoId));
        }
        // If we have duplicate data, also restore it
        if (duplicateData) {
          try {
            const parsedDuplicateData = JSON.parse(duplicateData);
          } catch (e) {
            toast.error(`Failed to parse duplicatePOData:${e}`);
          }
        }
      } else if (editMode === "true") {
        setIsEditMode(true);
        if (editPoId) {
          setEditingPoId(parseInt(editPoId));
        }
      } else if (viewMode === "true") {
        setIsViewMode(true);
      }

      setShowTypeActivity(true);

      // IMPORTANT: Only clean temporary storage items
      sessionStorage.removeItem("returnToPOForm");
      sessionStorage.removeItem("poFormData");
      sessionStorage.removeItem("selectedTypeActivities");
    }
  }, []);

  // ------------------- SUBMIT HANDLER (UPDATED) -------------------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Don't allow submission in view mode
    if (isViewMode) {
      router.push("/admin/po/PoTable");
      return;
    }

    setSubmitMessage("");
    setSubmitStatus("");
    setIsSubmitting(true);

    try {
      const types = Object.values(selectedTypeActivities).map(
        (typeObj: TypeActivityData) => ({
          type_id: Number(typeObj.typeId),
          activities: Array.isArray(typeObj.activities)
            ? typeObj.activities.map((activity: any) => ({
                activity_id: Number(activity.id),
                amount: Number(activity.amount),
              }))
            : [],
        }),
      );

      // Get circle_id - use only the first circle from the multi-select array
      // Build circles array from multi-select values
      const mappedCircles = Array.isArray(form.circle)
        ? form.circle
            .map((val) =>
              circles.find((c) => c.code === val || c.id === val) ||
              (typeof val === "number" ? { id: val, name: "" } : null),
            )
            .filter(Boolean)
            .map((c: any) => ({ id: c.id, name: c.name }))
        : [];

      const payload = {
        po_number: form.poNumber,
        po_date: form.poDate,
        client_id: selectedClientObj?.id,
        project_id: selectedProjectObj?.id,
        is_milestone_po: !!form.is_milestone_po,
        circles: mappedCircles,
        quantity: parseInt(form.poQuantity) || 0,
        valid_from: form.validFrom,
        valid_to: form.validTo,
        location: form.location,
        types,
      };

      let data;
      if (isEditMode && editingPoId) {
        // Update existing PO
        data = await updatePurchaseOrderAsync({
          poId: editingPoId,
          body: payload,
        });
        if (
          data?.code === 400 &&
          data?.message?.includes("No changes detected")
        ) {
          toast.info(data.message || "No changes detected");
          // Don't redirect immediately - let user see the info message
          return;
        } else if (data?.success) {
          toast.success(data.message || "PO updated successfully!");
          // Redirect after a short delay to show success message
          await queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });

          // Redirect after a short delay to show success message
          setTimeout(() => {
            router.push("/admin/po/PoTable");
          }, 1500);
        } else {
          // If update failed, show error and stay on page
          throw new Error(data?.message || "Failed to update PO");
        }
      } else {
        // Create new PO (for both create and duplicate modes)
        data = await createPurchaseOrderAsync(payload);

        // Check if creation was successful
        if (data?.success) {
          const successMessage = isDuplicateMode
            ? "PO duplicated successfully!"
            : "PO created successfully!";

          toast.success(data.message || successMessage);
          await queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });

          // Redirect after a short delay to show success message
          setTimeout(() => {
            router.push("/admin/po/PoTable");
          }, 1500);

          // Reset form only for create mode (not for duplicate)
          if (!isDuplicateMode) {
            setForm({
              client: "",
              circle: [],
              is_milestone_po: false,
              project: "",
              poDate: "",
              poNumber: "",
              poQuantity: "",
              poValue: "",
              location: "",
              validFrom: "",
              validTo: "",
              siteId: "",
              status: "",
            });
            setSelectedTypeActivities({});
            setShowTypeActivity(false);
          }
        } else {
          // If creation failed (e.g., PO already exists), show error and stay on page
          throw new Error(data?.message || "Failed to create PO");
        }
      }
    } catch (error: any) {
      const errorMessage = isEditMode
        ? "Failed to update PO"
        : isDuplicateMode
          ? "Failed to duplicate PO"
          : "Failed to create PO";

      // Check if it's a "PO already exists" error
      const errorMsg = error?.message || errorMessage;

      if (
        errorMsg.includes("already exists") ||
        errorMsg.includes("duplicate") ||
        errorMsg.includes("exist")
      ) {
        
        // Focus on PO number field
        const poNumberInput = document.querySelector(
          'input[name="poNumber"]',
        ) as HTMLInputElement;
        if (poNumberInput) {
          poNumberInput.focus();
          poNumberInput.select();
        }
      } else {
        toast.error(errorMsg);
      }

      toast.error(error?.message || "An error occurred");

      return; // Important: return here to prevent further execution
    } finally {
      setIsSubmitting(false);
    }
  };

  // ------------------- DELETE TYPE / ACTIVITY -------------------
  const onDeleteType = (type: string) => {
    if (isViewMode) return;

    setSelectedTypeActivities((prev) => {
      const updated = { ...prev };
      delete updated[type];
      return updated;
    });
  };
  // Add this after the existing state declarations, before the rest of the code
  const hasTypeActivities = useMemo(() => {
    const types = Object.values(selectedTypeActivities);
    if (types.length === 0) return false;

    return types.some(
      (type) => Array.isArray(type.activities) && type.activities.length > 0,
    );
  }, [selectedTypeActivities]);
  const onRemoveActivity = (type: string, activityName: string) => {
    if (isViewMode) return;

    setSelectedTypeActivities((prev) => {
      const typeData = prev[type];
      if (!typeData) return prev;

      const updatedActivities = typeData.activities.filter(
        (act: any) => act.name !== activityName,
      );

      const updatedTotalAmount = updatedActivities.reduce(
        (sum: number, act: any) => sum + (act.amount || 0),
        0,
      );

      return {
        ...prev,
        [type]: {
          ...typeData,
          activities: updatedActivities,
          totalAmount: updatedTotalAmount,
        },
      };
    });
  };

  // ------------------- GET PAGE TITLE -------------------
  const getPageTitle = () => {
    if (isViewMode) return "View PO";
    if (isEditMode) return "Edit PO";
    if (isDuplicateMode) return "Duplicate PO";
    return "PO Form";
  };


  const handleCancel = (e?: React.MouseEvent) => {
    if (isDirty) {
      if (e) e.preventDefault();
      setShowConfirmModal(true);
    } else {
      router.push("/admin/po/PoTable");
    }
  };

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 pb-12">
      <Header
        title={getPageTitle()}
        buttonLabel="Work Done Submission"
        showButton={false}
        breadcrumbHref={poFormHref}
      />

      {apiError && (
        <div className="mb-4 p-3 rounded-sm text-sm bg-red-100 text-red-700 border border-red-300">
          {apiError}
        </div>
      )}

      <POFormFields
        form={form}
        clients={clients}
        projects={projects}
        filteredProjects={projects}
        circles={circles}
        isLoadingClients={isLoadingClient}
        isLoadingProjects={isLoadingProjects}
        isLoadingCircles={isLoadingCircles}
        submitMessage={submitMessage}
        submitStatus={submitStatus}
        isSubmitting={isSubmitting}
        handleChange={handleChange}
        handleClientChange={handleClientChange}
        handleProjectChange={handleProjectChange}
        handleCircleChange={handleCircleChange}
        handleCheckboxChange={handleCheckboxChange}
        handleAddTypeActivity={handleAddTypeActivity}
        handleSubmit={handleSubmit}
        showTypeActivity={showTypeActivity}
        isViewMode={isViewMode}
        isEditMode={isEditMode}
        isDuplicateMode={isDuplicateMode}
        hasTypeActivities={hasTypeActivities}
        onCancel={handleCancel}
      />

      {(showTypeActivity || Object.keys(selectedTypeActivities).length > 0) && (
        <TypeActivity
          selectedTypeActivities={selectedTypeActivities}
          selectedProject={selectedProjectObj}
          handleAddTypeActivity={handleAddTypeActivity}
          router={router}
          onDeleteType={onDeleteType}
          onRemoveActivity={onRemoveActivity}
          isViewMode={isViewMode}
          isEditMode={isEditMode}
          isDuplicateMode={isDuplicateMode}
        />
      )}

      <ConfirmModal
        open={showConfirmModal}
        onConfirm={handleConfirmLeave}
        onCancel={handleCancelLeave}
        message="You have unsaved changes. Are you sure you want to leave?"
      />
    </div>
  );
}
