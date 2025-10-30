"use client";
import { useState, useEffect } from "react";
import { useCreatePurchaseOrder } from "@/hooks/usePO";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import TypeActivity from "../ComponentPO/TypeActivitySectionon";
import Header from "../ComponentPO/Header";
import POFormFields from "../ComponentPO/PoDetail";
import { useClient } from "@/hooks/useClient";
import { useProjectsByClient } from "@/hooks/useProject";
import { useCirclesByProject } from "@/hooks/useCircle";
import { act } from "react-dom/test-utils";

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

export default function POFormPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  // ------------------- FORM STATE -------------------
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
    Record<string, string[]>
  >({});
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | "">(
    ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeActivity, setShowTypeActivity] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ------------------- CLIENTS -------------------
  const {
    data: clientData,
    isLoading: isLoadingClient,
    error: clientError,
  } = useClient();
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

  // ------------------- MUTATION -------------------
  const { mutateAsync: createPurchaseOrderAsync } = useCreatePurchaseOrder();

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

      setShowTypeActivity(true);
      sessionStorage.removeItem("returnToPOForm");
    }
  }, []);

  // ------------------- SUBMIT HANDLER -------------------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage("");
    setSubmitStatus("");
    setIsSubmitting(true);

    try {
      const types = Object.values(selectedTypeActivities).map(
        (typeObj: any) => ({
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
      console.log("Submitting PO with payload:", payload);

      const data = await createPurchaseOrderAsync(payload);
      setSubmitStatus("success");
      setSubmitMessage(data.message || "PO created successfully!");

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

      await queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });
      router.push("/admin/po/PoTable");
    } catch (error: any) {
      setSubmitStatus("error");
      setSubmitMessage(error?.message || "Failed to create PO");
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

  const onRemoveActivity = (type: string, act: string) => {
    setSelectedTypeActivities((prev) => ({
      ...prev,
      [type]: prev[type].filter((a) => a !== act),
    }));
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

  // ------------------- UI -------------------
  return (
    <div className="container mx-auto bg-white dark:bg-gray-900">
      <Header title="PO Form" buttonLabel="Work Done Submission" />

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
      />

      {showTypeActivity && (
        <TypeActivity
          selectedTypeActivities={selectedTypeActivities}
          selectedProject={selectedProject}
          handleAddTypeActivity={handleAddTypeActivity}
          router={router}
          onDeleteType={onDeleteType}
          onRemoveActivity={onRemoveActivity}
        />
      )}
    </div>
  );
}
