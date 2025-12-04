"use client";
import { useState, useEffect, useRef } from "react";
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

interface POForm {
  client: string;
  circle: string;
  project: string;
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

const ConfirmModal = ({ open, onConfirm, onCancel, message }: { open: boolean, onConfirm: () => void, onCancel: () => void, message: string }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg p-6 w-90">
        <h2 className="text-xl text-black font-medium">Unsaved Changes</h2>
        <div className="mb-4 mt-3 text-gray-900 text-base">{message}</div>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-9 py-1 rounded bg-gray-200 text-gray-700">No</button>
          <button onClick={onConfirm} className="px-9 py-1 rounded bg-red-600 text-white">Yes</button>
        </div>
      </div>
    </div>
  );
};

export default function POFormPage() {
  
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<POForm>({
    client: "",
    circle: "",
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
    ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeActivity, setShowTypeActivity] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingPoId, setEditingPoId] = useState<number | null>(null);

  // Duplicate mode state
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
  const [duplicateSourcePoId, setDuplicateSourcePoId] = useState<number | null>(
    null
  );

  // Dirty form state
  const [isDirty, setIsDirty] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // ------------------- CLIENTS -------------------
  const {
    data: clientData,
    isLoading: isLoadingClient,
    error: clientError,
  } = useAllClients();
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
  const selectedCircleObj = circles.find((c) => c.code === form.circle);

  // ------------------- MUTATIONS -------------------
  const { mutateAsync: createPurchaseOrderAsync } = useCreatePurchaseOrder();
  const { mutateAsync: updatePurchaseOrderAsync } = useUpdatePurchaseOrder();

  useEffect(() => {
    const editData = sessionStorage.getItem("editPOData");
    const editMode = sessionStorage.getItem("isEditMode");
    const duplicateData = sessionStorage.getItem("duplicatePOData");
    const duplicateMode = sessionStorage.getItem("isDuplicateMode");

    console.log("Form Mode Initialization:", {
      editMode,
      duplicateMode,
      hasEditData: !!editData,
      hasDuplicateData: !!duplicateData,
    });

    // Handle Edit Mode
    if (editMode === "true" && editData) {
      try {
        const poData = JSON.parse(editData);
        console.log("Parsed PO Data for editing:", poData);

        setIsEditMode(true);
        setEditingPoId(poData.id);
        setShowTypeActivity(true);

        // Pre-fill form with existing PO data (including PO number)
        setForm({
          client: poData.client?.company_name || poData.client?.name || "",
          circle: poData.circle?.code || poData.circle?.name || "",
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
        });

        // Pre-fill type activities with proper structure
        if (poData.types && Array.isArray(poData.types)) {
          console.log("Processing types for edit:", poData.types);
          const typesData: Record<string, TypeActivityData> = {};

          poData.types.forEach((type: any, index: number) => {
            console.log(`Type ${index}:`, type);

            const typeId = type.id || type.type_id || index;
            const typeName = type.name || type.type_name || `Type-${typeId}`;

            let activities = [];
            if (Array.isArray(type.activities)) {
              activities = type.activities.map(
                (act: any, actIndex: number) => ({
                  id: act.id || act.activity_id || actIndex,
                  name: act.name || act.activity_name || `Activity-${actIndex}`,
                  amount: act.amount || act.value || 0,
                })
              );
            }

            typesData[typeName] = {
              typeId: typeId,
              typeName: typeName,
              activities: activities,
              totalAmount: activities.reduce(
                (sum: number, act: any) => sum + (act.amount || 0),
                0
              ),
            };

            console.log(
              `Added type "${typeName}" with ${activities.length} activities`
            );
          });

          console.log("Final typesData for edit:", typesData);
          setSelectedTypeActivities(typesData);
        }

        // Clean up session storage
        sessionStorage.removeItem("editPOData");
        sessionStorage.removeItem("isEditMode");
      } catch (error) {
        console.error("Error parsing edit PO data:", error);
        toast.error(`${error} - Failed to load PO data for editing`);
      }
    }

    // Handle Duplicate Mode
    if (duplicateMode === "true" && duplicateData) {
      try {
        const poData = JSON.parse(duplicateData);
        console.log("Parsed PO Data for duplication:", poData);

        setIsDuplicateMode(true);
        setDuplicateSourcePoId(poData.id);
        setShowTypeActivity(true);

        // Pre-fill form with existing PO data but clear PO number
        setForm({
          client: poData.client?.company_name || poData.client?.name || "",
          circle: poData.circle?.code || poData.circle?.name || "",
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
        });

        // Pre-fill type activities (same structure as edit)
        if (poData.types && Array.isArray(poData.types)) {
          console.log("Processing types for duplicate:", poData.types);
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
                })
              );
            }

            typesData[typeName] = {
              typeId: typeId,
              typeName: typeName,
              activities: activities,
              totalAmount: activities.reduce(
                (sum: number, act: any) => sum + (act.amount || 0),
                0
              ),
            };

            console.log(
              `Added type "${typeName}" with ${activities.length} activities for duplicate`
            );
          });

          console.log("Final typesData for duplicate:", typesData);
          setSelectedTypeActivities(typesData);
        }

        // Clean up session storage
        sessionStorage.removeItem("duplicatePOData");
        sessionStorage.removeItem("isDuplicateMode");
      } catch (error) {
        console.error("Error parsing duplicate PO data:", error);
        toast.error(`${error} - Failed to load PO data for duplication`);
      }
    }
  }, []);

  // Track if form is dirty
  useEffect(() => {
    const isAnyFieldFilled = Object.values(form).some((v) => v && v !== "");
    setIsDirty(isAnyFieldFilled);
  }, [form]);

  // Handle browser back button
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) { // isDirty: true if form has unsaved changes
        e.preventDefault();
        e.returnValue = ""; // Show browser's default confirmation dialog
        return "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  // Handle browser back/forward navigation (popstate)
  const ignoreNextPopRef = useRef(false);
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (isDirty && !ignoreNextPopRef.current) {
        setShowConfirmModal(true);
        // Push current route back to prevent navigation
        window.history.pushState(null, "", window.location.pathname + window.location.search);
        ignoreNextPopRef.current = true;
      } else {
        ignoreNextPopRef.current = false;
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isDirty]);


  // ------------------- FORM HANDLERS -------------------
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (submitMessage) {
      setSubmitMessage("");
      setSubmitStatus("");
    }
  };

  const handleClientChange = (clientName: string) => {
    setForm({
      client: clientName,
      project: "",
      circle: "",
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
    setForm((prev) => ({ ...prev, project: projectName, circle: "" }));
  };

  const handleCircleChange = (circleCode: string) => {
    setForm((prev) => ({ ...prev, circle: circleCode }));
  };

  const handleAddTypeActivity = () => {
    try {
      sessionStorage.setItem("poFormData", JSON.stringify(form));
      sessionStorage.setItem(
        "selectedTypeActivities",
        JSON.stringify(selectedTypeActivities || {})
      );
      sessionStorage.setItem("returnToPOForm", "true");

      if (isEditMode && editingPoId) {
        sessionStorage.setItem("isEditMode", "true");
        sessionStorage.setItem("editPOId", editingPoId.toString());
      } else if (isDuplicateMode && duplicateSourcePoId) {
        sessionStorage.setItem("isDuplicateMode", "true");
        sessionStorage.setItem("duplicatePOId", duplicateSourcePoId.toString());
      }
    } catch (err) {
      console.error("Failed to preserve PO form data:", err);
    }

    router.push("/admin/type");
  };

  // ------------------- RESTORE SESSION DATA -------------------
  useEffect(() => {
    const returnToPO = sessionStorage.getItem("returnToPOForm");

    if (returnToPO) {
      const savedForm = sessionStorage.getItem("poFormData");
      const savedTypes = sessionStorage.getItem("selectedTypeActivities");
      const editMode = sessionStorage.getItem("isEditMode");
      const editPoId = sessionStorage.getItem("editPOId");
      const duplicateMode = sessionStorage.getItem("isDuplicateMode");
      const duplicatePoId = sessionStorage.getItem("duplicatePOId");

      if (savedForm) {
        try {
          const parsed = JSON.parse(savedForm);
          setForm((prev) => ({ ...prev, ...parsed }));
        } catch (e) {
          console.error("Failed to parse saved PO form data", e);
        }
      }

      if (savedTypes) {
        try {
          setSelectedTypeActivities(JSON.parse(savedTypes));
        } catch (e) {
          console.error("Failed to parse saved selectedTypeActivities", e);
        }
      }

      if (editMode === "true") {
        setIsEditMode(true);
        if (editPoId) {
          setEditingPoId(parseInt(editPoId));
        }
      }

      if (duplicateMode === "true") {
        setIsDuplicateMode(true);
        if (duplicatePoId) {
          setDuplicateSourcePoId(parseInt(duplicatePoId));
        }
      }

      setShowTypeActivity(true);
      sessionStorage.removeItem("returnToPOForm");
      sessionStorage.removeItem("poFormData");
      sessionStorage.removeItem("editPOId");
      sessionStorage.removeItem("duplicatePOId");
    }
  }, []);

  // ------------------- SUBMIT HANDLER (UPDATED) -------------------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        })
      );

      const payload = {
        po_number: form.poNumber,
        po_date: form.poDate,
        client_id: selectedClientObj?.id,
        project_id: selectedProjectObj?.id,
        circle_id: selectedCircleObj?.id,
        quantity: parseInt(form.poQuantity) || 0,
        valid_from: form.validFrom,
        valid_to: form.validTo,
        location: form.location,
        types,
      };

      console.log(
        isEditMode
          ? "Updating PO with payload:"
          : isDuplicateMode
            ? "Creating duplicate PO with payload:"
            : "Creating PO with payload:",
        payload
      );

      let data;
      if (isEditMode && editingPoId) {
        // Update existing PO
        data = await updatePurchaseOrderAsync({
          poId: editingPoId,
          body: payload,
        });
        toast.success(data.message || "PO updated successfully!");
      } else {
        // Create new PO (for both create and duplicate modes)
        data = await createPurchaseOrderAsync(payload);

        const successMessage = isDuplicateMode
          ? "PO duplicated successfully!"
          : "PO created successfully!";

        toast.success(data.message || successMessage);

        // Reset form only for create mode (not for duplicate)
        if (!isDuplicateMode) {
          setForm({
            client: "",
            circle: "",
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
      }

      await queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });

      // Redirect after a short delay to show success message
      setTimeout(() => {
        router.push("/admin/po/PoTable");
      }, 1500);
    } catch (error: any) {
      const errorMessage = isEditMode
        ? "Failed to update PO"
        : isDuplicateMode
          ? "Failed to duplicate PO"
          : "Failed to create PO";

      toast.error(error?.message || errorMessage);
      console.log(error?.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ------------------- DELETE TYPE / ACTIVITY -------------------
  const onDeleteType = (type: string) => {
    setSelectedTypeActivities((prev) => {
      const updated = { ...prev };
      delete updated[type];
      return updated;
    });
  };

  const onRemoveActivity = (type: string, activityName: string) => {
    setSelectedTypeActivities((prev) => {
      const typeData = prev[type];
      if (!typeData) return prev;

      const updatedActivities = typeData.activities.filter(
        (act: any) => act.name !== activityName
      );

      const updatedTotalAmount = updatedActivities.reduce(
        (sum: number, act: any) => sum + (act.amount || 0),
        0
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

  // ------------------- AUTH STATES -------------------
  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-gray-600">Please log in to access this page.</p>
      </div>
    );
  }

  const handleCancel = (e?: React.MouseEvent) => {
    if (isDirty) {
      if (e) e.preventDefault();
      setShowConfirmModal(true);
    } else {
      router.push("/admin/po/PoTable");
    }
  };

  const handleConfirmLeave = () => {
    setShowConfirmModal(false);
    router.push("/admin/po/PoTable");
  };

  const handleCancelLeave = () => {
    setShowConfirmModal(false);
  };

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 pb-12">
      <Header
        title={
          isEditMode ? "Edit PO" : isDuplicateMode ? "Duplicate PO" : "PO Form"
        }
        buttonLabel="Work Done Submission"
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
        handleAddTypeActivity={handleAddTypeActivity}
        handleSubmit={handleSubmit}
        showTypeActivity={showTypeActivity}
        isEditMode={isEditMode}
        isDuplicateMode={isDuplicateMode}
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
