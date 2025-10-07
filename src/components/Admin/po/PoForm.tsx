// app/page.tsx or pages/index.tsx
"use client";
import { useState, useEffect, useMemo } from "react";
import { useCreatePurchaseOrder } from "@/hooks/usePO";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import TypeActivity from "../ComponentPO/TypeActivitySectionon";
import Header from "../ComponentPO/Header";
import POFormFields from "../ComponentPO/PoDetail";
import { useClient } from "@/hooks/useClient";
import { useProjectsByClient } from "@/hooks/useProject";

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

interface APIResponse {
  code: number;
  message: string;
  data: string | null;
  success: boolean;
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address: string | null;
  is_active: number;
}

interface Project {
  id: number;
  name: string;
  client?: {
    id: number;
    company_name: string;
    display_name: string;
  };
  circle?: Array<{
    id: number;
    code: string;
    name: string;
  }>;
  // optional types with activities (matches shape used elsewhere)
  type?: Array<{
    id?: number;
    name: string;
    activity?: Array<{
      id?: number;
      name: string;
    }>;
  }>;
}

interface Circle {
  id: number;
  code: string;
  name: string;
}

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";

export default function POFormPage() {
  const { data: session, status: sessionStatus } = useSession();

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
  const router = useRouter();
  // API data states
  // const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);

  const [circles, setCircles] = useState<Circle[]>([]);
  // selected types/activities saved by the Type/Activity flow
  const [selectedTypeActivities, setSelectedTypeActivities] = useState<{
    [key: string]: string[];
  }>({});
  // optional selected project reference (used in rendering existing project types)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Loading states
  // const [isLoadingClients, setIsLoadingClients] = useState<boolean>(false);
  const [isLoadingProjects, setIsLoadingProjects] = useState<boolean>(false);

  const [isLoadingCircles, setIsLoadingCircles] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Error states
  const [submitMessage, setSubmitMessage] = useState<string>("");
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | "">(
    ""
  );
  const [apiError, setApiError] = useState<string | null>(null);
  const [showTypeActivity, setShowTypeActivity] = useState(false);

  // API Helper Functions
  const getAuthHeaders = () => {
    const token = session?.accessToken;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token) throw new Error("No access token available");

      const headers = { ...getAuthHeaders(), ...options.headers };
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "API request failed");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };
  const {
    data: clientData,
    isLoading: isLoadingClient,
    error: clientError,
    refetch: clientRefetch,
  } = useClient();
  const clients: Client[] = clientData?.data?.clients || [];

  // Fetch functions
  // const fetchClients = async () => {
  //   if (sessionStatus !== "authenticated") return;
  //   setIsLoadingClients(true);
  //   setApiError(null);

  //   try {
  //     const response = await apiCall("/client/all");
  //     if (response.success && response.data) {
  //       setClients(response.data.clients || []);
  //     }
  //   } catch (error) {
  //     setApiError("Failed to fetch clients");
  //     console.error("Error fetching clients:", error);
  //   } finally {
  //     setIsLoadingClients(false);
  //   }
  // };

  // Inside your POFormPage component

  const fetchProjects = async (clientId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingProjects(true);

    try {
      const response = await apiCall(`/project/client/${clientId}`);
      if (response.success && response.data) {
        console.log("Fetched projects:", response.data);
        setProjects(response.data || []);
        setFilteredProjects(response.data || []);
      }
    } catch (error) {
      setApiError("Failed to fetch projects");
      console.error("Error fetching projects:", error);
    } finally {
      setIsLoadingProjects(false);
    }
  };
  const fetchCircles = async (projectId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingCircles(true);

    try {
      const response = await apiCall(`/project/circle/${projectId}`);
      if (response.success && response.data) {
        console.log("Fetched circles:", response.data);
        setCircles(response.data || []);
      }
    } catch (error) {
      setApiError("Failed to fetch circles");
      console.error("Error fetching circles:", error);
    } finally {
      setIsLoadingCircles(false);
    }
  };

  // Handle form changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear any previous messages when user starts typing
    if (submitMessage) {
      setSubmitMessage("");
      setSubmitStatus("");
    }
  };

  const handleClientChange = (clientName: string) => {
    setForm((prev) => ({
      ...prev,
      client: clientName,
      project: "",
      circle: "",
    }));
    setFilteredProjects([]);
    setCircles([]);

    const client = clients.find((c) => c.company_name === clientName);
    if (client) {
      fetchProjects(client.id);
    }
  };
  const handleAddTypeActivity = () => {
    // Save current form data and selected type/activities to sessionStorage
    try {
      const currentFormData = {
        client: form.client,
        project: form.project,
        circle: form.circle,
        poDate: form.poDate,
        poNumber: form.poNumber,
        poQuantity: form.poQuantity,
        poValue: form.poValue,
        location: form.location,
        validFrom: form.validFrom,
        validTo: form.validTo,
        siteId: form.siteId,
        status: form.status,
      };
      sessionStorage.setItem("poFormData", JSON.stringify(currentFormData));
      sessionStorage.setItem(
        "selectedTypeActivities",
        JSON.stringify(selectedTypeActivities || {})
      );
      // Mark that we're returning to PO form after editing types
      sessionStorage.setItem("returnToPOForm", "true");
    } catch (err) {
      console.error("Failed to preserve PO form data:", err);
    }

    // Navigate to type/activity page
    router.push("/admin/type");
  };

  // On mount: if returning from type/activity page, restore saved data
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

      // ✅ Only remove return flag, not the data
      sessionStorage.removeItem("returnToPOForm");
    }
  }, []);

  const handleProjectChange = (projectName: string) => {
    setForm((prev) => ({ ...prev, project: projectName, circle: "" }));
    setCircles([]);

    const project = projects.find((p) => p.name === projectName);
    if (project) {
      fetchCircles(project.id);
    }
  };

  const handleCircleChange = (circleCode: string) => {
    setForm((prev) => ({ ...prev, circle: circleCode }));
  };

  const { mutateAsync: createPurchaseOrderAsync } = useCreatePurchaseOrder();
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage("");
    setSubmitStatus("");
    setIsSubmitting(true);

    // Find the selected client and project objects
    const selectedClientObj = clients.find(
      (c) => c.company_name === form.client
    );
    const selectedProjectObj = projects.find((p) => p.name === form.project);

    // Transform selectedTypeActivities to types array using typeId and activity.id from the object structure
    const types = Object.values(selectedTypeActivities).map((typeObj: any) => ({
      type_id: Number(typeObj.typeId),
      activities: Array.isArray(typeObj.activities)
        ? typeObj.activities.map((activity: any) => ({
            activity_id: Number(activity.id),
          }))
        : [],
    }));

    const payload = {
      po_number: form.poNumber,
      po_date: form.poDate,
      client_id: selectedClientObj?.id,
      project_id: selectedProjectObj?.id,
      quantity: parseInt(form.poQuantity) || 0,
      valid_from: form.validFrom,
      valid_to: form.validTo,
      location: form.location,
      types,
    };

    try {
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
      setFilteredProjects([]);
      setCircles([]);

      // ensure table shows new PO
      await queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });
      await queryClient.refetchQueries({ queryKey: ["purchaseOrders"] });
      router.push("/admin/po/PoTable");
    } catch (error: any) {
      setSubmitStatus("error");
      setSubmitMessage(error?.message || "Failed to create PO");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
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
    setSubmitMessage("");
    setSubmitStatus("");
    setFilteredProjects([]);
    setCircles([]);
  };

  // Fetch data on component mount
  useEffect(() => {
    if (sessionStatus === "authenticated") {
      clientRefetch();
    }
  }, [sessionStatus]);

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
  useEffect(() => {
    if (!form.project) {
      setSelectedProject(null);
      return;
    }

    // wait until projects are fetched
    if (!projects || projects.length === 0) return;

    const found = projects.find((p) => p.name === form.project) || null;
    setSelectedProject(found);
  }, [form.project, projects]);
  useEffect(() => {
    if (form.client && clients.length > 0 && filteredProjects.length === 0) {
      const clientObj = clients.find((c) => c.company_name === form.client);
      if (clientObj) {
        fetchProjects(clientObj.id);
      }
    }
  }, [form.client, clients]);

  useEffect(() => {
    if (form.project && projects.length > 0 && circles.length === 0) {
      const projectObj = projects.find((p) => p.name === form.project);
      if (projectObj) {
        fetchCircles(projectObj.id);
      }
    }
  }, [form.project, projects]);

  // Inside your component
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

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      <Header title="Po Form" buttonLabel="Work Done Submission" />

      {/* API Error Display */}
      {apiError && (
        <div className="mb-4 p-3 rounded-sm text-sm bg-red-100 text-red-700 border border-red-300">
          {apiError}
        </div>
      )}

      {/* Form */}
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
