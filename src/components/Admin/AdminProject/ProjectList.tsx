"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Loader from "@/components/Loader/loader";
import { useProject } from "@/hooks/useProject";

interface Project {
  id: number;
  name: string;
  client: {
    id: number;
    company_name: string;
    display_name: string;
    gst_number?: string;
    state?: string;
    address?: string;
    alternate_address?: string;
    is_active?: number;
    added_by?: any;
    created_at?: string;
  };
  circle: Array<{
    id: number;
    code: string;
    name: string;
  }>;
  site?: any;
  type: Array<{
    id: number;
    name: string;
    activity: Array<{
      id: number;
      name: string;
    }>;
  }>;
  created_by?: {
    id: number;
    name: string;
  };
  created_at: string;
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
}

interface Circle {
  id: number;
  name: string;
}

interface TypeActivity {
  id: string;
  name: string;
}

type SortField =
  | "id"
  | "client_name"
  | "project_name"
  | "circle"
  | "type"
  | "activity";
type SortDirection = "asc" | "desc";
type FilterStatus = "all" | "active" | "inactive";
type FormMode = "create" | "view" | "edit";

const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;

// Base URL
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";
const AlertModal: React.FC<{
  isOpen: boolean;
  message: string;
  isError: boolean;
  onClose: () => void;
}> = ({ isOpen, message, isError, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000); // Auto-close after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md border border-[#e3e3e3]`}
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          {isError ? "Error" : "Success"}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{message}</p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const ProjectList: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSideFormOpen, setIsSideFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [sortedProjects, setSortedProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [isSideFormLoading, setIsSideFormLoading] = useState(false);
  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    message: string;
    isError: boolean;
  }>({ isOpen: false, message: "", isError: false });

  // Form data
  const [clients, setClients] = useState<Client[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [typeActivities, setTypeActivities] = useState<{
    [key: string]: TypeActivity[];
  }>({});
  const [selectedTypeActivities, setSelectedTypeActivities] = useState<{
    [key: string]: string[];
  }>({});

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>(""); // Changed to manual input
  const [selectedCircleId, setSelectedCircleId] = useState<number | null>(null); // Single selection

  const [formData, setFormData] = useState({
    client_name: "",
    project_name: "",
    circle: "",
  });

  const [itemsPerPage, setItemsPerPage] = useState(10);
  // API Helper Functions
  const getAuthHeaders = () => {
    const token = session?.accessToken;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const refreshAccessToken = async () => {
    try {
      if (!session?.refreshToken) throw new Error("No refresh token available");
      const response = await fetch(`${BASE_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      });

      if (!response.ok) throw new Error("Failed to refresh token");
      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error("Error refreshing token:", error);
      setProjectError("Session expired. Please log in again.");
      setTimeout(() => router.push("/"), 2000);
      return null;
    }
  };

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token) throw new Error("No access token available");

      const headers = { ...getAuthHeaders(), ...options.headers };
      let response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          headers.Authorization = `Bearer ${newToken}`;
          response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers,
          });
        }
      }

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

  // Fetch all circles from API
  const fetchAllCircles = async () => {
    try {
      const response = await apiCall("/circle/all");
      if (response.success && response.data) {
        setCircles(response.data.circles || []);
      } else {
        console.error("Failed to fetch circles:", response.message);
        setCircles([]);
      }
    } catch (error) {
      console.error("Error fetching circles:", error);
      setCircles([]);
    }
  };

  const handleRowClick = (projectId: number) => {
    handleViewProject(projectId);
  };

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  const openSideForm = async (mode: FormMode, project?: Project) => {
    if (sessionStatus !== "authenticated") {
      setProjectError("Please log in to perform this action.");
      return;
    }

    setFormMode(mode);
    setSelectedProject(project || null);
    setIsSideFormOpen(true);

    // Check if we're returning from type/activity page FIRST
    const preserveTypeActivities = sessionStorage.getItem(
      "preserveTypeActivities"
    );
    const savedFormData = sessionStorage.getItem("projectFormData");
    const savedTypeActivities = sessionStorage.getItem(
      "selectedTypeActivities"
    );

    try {
      // Load clients and circles
      const res = await apiCall("/client/all");
      const clientList = res?.data?.clients || [];
      setClients(clientList);

      await fetchAllCircles();

      if (preserveTypeActivities && savedFormData) {
        // Restore from sessionStorage
        const parsedData = JSON.parse(savedFormData);

        // Set all form data
        setFormData(parsedData);
        setSelectedClientId(parsedData.client_id);
        setProjectName(parsedData.project_name || "");
        setSelectedCircleId(parsedData.circle_id);

        // Restore type activities
        if (savedTypeActivities) {
          setSelectedTypeActivities(JSON.parse(savedTypeActivities));
        }

        // Clear the flags after restoration
        sessionStorage.removeItem("preserveTypeActivities");
        sessionStorage.removeItem("selectedTypeActivities");
        sessionStorage.removeItem("projectFormData");
        // Clear return flag if present so we don't reopen repeatedly
        sessionStorage.removeItem("returnToProject");
      } else if (project && mode !== "create") {
        // Handle existing project data for edit/view modes
        const existingTypes: { [key: string]: string[] } = {};
        if (project.type?.length > 0) {
          project.type.forEach((type) => {
            existingTypes[type.name] = type.activity.map(
              (activity) => activity.name
            );
          });
        }
        setSelectedTypeActivities(existingTypes);

        // Set form data for edit/view
        setSelectedClientId(project.client?.id.toString() || null);
        setProjectName(project.name || "");
        setSelectedCircleId(project.circle?.[0]?.id || null);
      } else {
        // Normal flow - reset everything
        setSelectedTypeActivities({});
        setFormData({ client_name: "", project_name: "", circle: "" });
        setSelectedClientId(null);
        setProjectName("");
        setSelectedCircleId(null);
      }
    } catch (err) {
      console.error("Failed to load initial data:", err);
    }
  };

  const closeSideForm = () => {
    setIsSideFormOpen(false);
    setSelectedProject(null);
    setFormMode("create");
    setSelectedTypeActivities({});
    setProjectName("");
    setSelectedCircleId(null);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleStatusDropdown = () => {
    setIsStatusDropdownOpen(!isStatusDropdownOpen);
  };

  const handleStatusFilter = (status: FilterStatus) => {
    setFilterStatus(status);
    setIsStatusDropdownOpen(false);
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    const newDirection: SortDirection =
      sortField === field && sortDirection === "asc" ? "desc" : "asc";
    setSortField(field);
    setSortDirection(newDirection);
  };

  const sortProjects = (projectsToSort: Project[]) => {
    return [...projectsToSort].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case "id":
          aValue = a.id;
          bValue = b.id;
          break;
        case "client_name":
          aValue = a.client?.company_name?.toLowerCase() || "";
          bValue = b.client?.company_name?.toLowerCase() || "";
          break;
        case "project_name":
          aValue = a.name?.toLowerCase() || "";
          bValue = b.name?.toLowerCase() || "";
          break;
        case "circle":
          aValue =
            a.circle
              ?.map((c) => c.name)
              .join(", ")
              .toLowerCase() || "";
          bValue =
            b.circle
              ?.map((c) => c.name)
              .join(", ")
              .toLowerCase() || "";
          break;
        case "type":
          aValue =
            a.type
              ?.map((t) => t.name)
              .join(", ")
              .toLowerCase() || "";
          bValue =
            b.type
              ?.map((t) => t.name)
              .join(", ")
              .toLowerCase() || "";
          break;
        case "activity":
          aValue =
            a.type
              ?.flatMap((t) => t.activity?.map((act) => act.name) || [])
              .join(", ")
              .toLowerCase() || "";
          bValue =
            b.type
              ?.flatMap((t) => t.activity?.map((act) => act.name) || [])
              .join(", ")
              .toLowerCase() || "";
          break;
        default:
          aValue = "";
          bValue = "";
      }

      if (sortField === "id") {
        aValue = Number(aValue);
        bValue = Number(bValue);
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  };

  const handleImport = () => {
    console.log("Import clicked");
    setIsMenuOpen(false);
  };

  const toggleActionMenu = (projectId: number) => {
    setActionMenuOpen(actionMenuOpen === projectId ? null : projectId);
  };

  const filterProjects = (projectsToFilter: Project[]) => {
    if (filterStatus === "all") return projectsToFilter;

    if (filterStatus === "active") {
      return projectsToFilter.filter((p) => p.client.is_active === 1);
    } else {
      return projectsToFilter.filter((p) => p.client.is_active === 0);
    }
  };

  const handleExport = () => {
    console.log("Export clicked");
    setIsMenuOpen(false);
  };

  const handleCancel = () => {
    // Clear any saved data from sessionStorage
    sessionStorage.removeItem("projectFormData");
    sessionStorage.removeItem("selectedTypeActivities");
    sessionStorage.removeItem("preserveTypeActivities");
    sessionStorage.removeItem("returnToProject");

    // Reset form state
    setSelectedTypeActivities({});
    setFormData({ client_name: "", project_name: "", circle: "" });
    setSelectedClientId(null);
    setProjectName("");
    setSelectedCircleId(null);

    // Close the modal
    closeSideForm();
  };

  const handleAddTypeActivity = () => {
    // Save current form data to sessionStorage
    const currentFormData = {
      client_id: selectedClientId,
      project_name: projectName,
      circle_id: selectedCircleId,
      client_name:
        clients.find((c) => c.id.toString() === selectedClientId)
          ?.company_name || "",
      circle_name: circles.find((c) => c.id === selectedCircleId)?.name || "",
    };

    sessionStorage.setItem("projectFormData", JSON.stringify(currentFormData));
    sessionStorage.setItem(
      "selectedTypeActivities",
      JSON.stringify(selectedTypeActivities)
    );
    sessionStorage.setItem("returnToProject", "true");

    // Navigate to type/activity page
    router.push("/admin/type");
  };

  const updateTypeName = (oldKey: string, newName: string) => {
    setSelectedTypeActivities((prev) => {
      const newState = { ...prev };
      const activities = newState[oldKey] || [];
      delete newState[oldKey];
      newState[newName] = activities;
      return newState;
    });
  };

  const addActivity = (typeKey: string, activity: string) => {
    setSelectedTypeActivities((prev) => ({
      ...prev,
      [typeKey]: [...(prev[typeKey] || []), activity],
    }));
  };

  const removeActivity = (typeKey: string, activityIndex: number) => {
    setSelectedTypeActivities((prev) => ({
      ...prev,
      [typeKey]: prev[typeKey].filter((_, index) => index !== activityIndex),
    }));
  };

  const handleCreateProject = async () => {
    if (sessionStatus !== "authenticated") {
      setProjectError("Please log in to create a Project.");
      return;
    }
    setIsProcessing(true);
    try {
      const selectedClient = clients.find(
        (c) => c.id.toString() === selectedClientId
      );

      const requestBody = {
        client_id: selectedClient?.id,
        name: projectName.trim(),
        circle: selectedCircleId ? [{ id: selectedCircleId }] : [],
        type: Object.entries(selectedTypeActivities).map(
          ([typeName, activities]) => ({
            name: typeName,
            activity: activities.map((name) => ({ name })),
          })
        ),
      };

      await apiCall("/project/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log("Project created:", requestBody);
      // alert("Project created successfully!");
      setAlertModal({
        isOpen: true,
        message: "Project created successfully",
        isError: false,
      });
      await refetch(); // Refresh the projects list
      closeSideForm();
    } catch (error) {
      console.error("Failed to create project:", error);
      // alert("Failed to create project. Please try again.");
      setAlertModal({
        isOpen: true,
        message: "Failed to create Project",
        isError: true,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle circle selection
  // Accepts both native select and simulated event from button
  const handleCircleChange = (e: { target: { value: string } }) => {
    const circleId = e.target.value ? parseInt(e.target.value) : null;
    setSelectedCircleId(circleId);
  };

  const handleProjectAction = async (action: string, projectId: number) => {
    if (sessionStatus !== "authenticated") {
      setProjectError("Please log in to perform this action.");
      return;
    }
    setActionMenuOpen(null);

    if (action === "View") {
      await handleViewProject(projectId);
    } else if (action === "Edit") {
      await handleEditProject(projectId);
    } else if (action === "Delete") {
      setSelectedProject(projects.find((p) => p.id === projectId) || null);
      setDeleteConfirmOpen(true);
    }
  };

  const handleViewProject = async (projectId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/project/${projectId}`);

      if (response.success && response.data) {
        openSideForm("view", response.data);
      } else {
        throw new Error(response.message || "Failed to fetch project");
      }
    } catch (error) {
      // alert(
      //   "Error fetching project details: " +
      //     (error instanceof Error ? error.message : "Unknown error")
      // );
      setAlertModal({
        isOpen: true,
        message:
          "No Project found. Please check your connection or try again later.",
        isError: true,
      });
      console.error("View project error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    }
  };

  const handleEditProject = async (projectId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/project/${projectId}`);

      if (response.success && response.data) {
        openSideForm("edit", response.data);
      } else {
        throw new Error(response.message || "Failed to fetch project");
      }
    } catch (error) {
      // alert(
      //   "Error fetching project details: " +
      //     (error instanceof Error ? error.message : "Unknown error")
      // );

      setAlertModal({
        isOpen: true,
        message: "Unable to load Project details. Please try again later.",
        isError: true,
      });
      console.error("Edit project error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (sessionStatus !== "authenticated") {
      setProjectError("Please log in to delete a project.");
      return;
    }
    setIsProcessing(true);

    try {
      const response = await apiCall(`/project/${projectId}`, {
        method: "DELETE",
      });

      if (response.success) {
        await refetch();
        setDeleteConfirmOpen(false);
        setSelectedProject(null);
        setAlertModal({
          isOpen: true,
          message: "Project deleted successfully",
          isError: false,
        });
      } else {
        throw new Error("Failed to delete project");
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Failed to delete Project",
        isError: true,
      });
      console.error("Delete project error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateProject = async () => {
    if (!selectedProject || sessionStatus !== "authenticated") return;

    setIsProcessing(true);

    try {
      const types = Object.entries(selectedTypeActivities).map(
        ([typeName, activities]) => ({
          name: typeName,
          activity: activities.map((activity) => ({ name: activity })),
        })
      );

      const selectedClient = clients.find(
        (c) => c.id.toString() === selectedClientId
      );

      const projectData = {
        name: projectName.trim(),
        client_id: selectedClient?.id || selectedProject.client?.id,
        circle: selectedCircleId ? [{ id: selectedCircleId }] : [],
        types: types,
      };

      const response = await apiCall(`/project/${selectedProject.id}`, {
        method: "PUT",
        body: JSON.stringify(projectData),
      });

      if (response.success) {
        await refetch();
        closeSideForm();
        // alert("Project updated successfully");
        setAlertModal({
          isOpen: true,
          message: "Project updated successfully",
          isError: false,
        });
      } else {
        throw new Error(response.message || "Failed to update project");
      }
    } catch (error) {
      // alert(
      //   "Error updating project: " +
      //     (error instanceof Error ? error.message : "Unknown error")
      // );
      setAlertModal({
        isOpen: true,
        message: "Failed to update Project",
        isError: true,
      });
      console.error("Update project error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getFormTitle = () => {
    switch (formMode) {
      case "create":
        return "Create Project";
      case "view":
        return "View Project";
      case "edit":
        return "Edit Project";
      default:
        return "Project";
    }
  };

  //   const fetchProjects = async () => {
  //     if (sessionStatus !== "authenticated") {
  //       setProjectError("Please log in to fetch projects.");
  //       return;
  //     }
  //     setIsLoadingProjects(true);
  //     setProjectError(null);

  //     try {
  //       const response = await apiCall("/project/all");

  //       if (response.success && response.data) {
  //         setProjects(response.data.projects || []);
  //         setFilteredProjects(response.data.projects || []);
  //         setSortedProjects(response.data.projects || []);
  //         setTotalEntries(response.data.total_records || 0);
  //       } else {
  //         throw new Error(response.message || "Failed to fetch projects");
  //       }
  //     } catch (err) {
  //       setProjectError(
  //         err instanceof Error ? err.message : "Projects API is not responding"
  //       );
  //       setProjects([]);
  //       setFilteredProjects([]);
  //       setSortedProjects([]);
  //     } finally {
  //       setIsLoadingProjects(false);
  //     }
  //   };
  const { data, isLoading, error, refetch } = useProject(); // use isFetching too to detect active refetches

  useEffect(() => {
    if (data?.success && data.data) {
      // API may return data as an array or as an object containing { projects: Project[], total_records }
      const payload: any = data.data;

      const projectArray: Project[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.projects)
          ? payload.projects
          : [];

      const total = Array.isArray(payload)
        ? payload.length
        : typeof payload?.total_records === "number"
          ? payload.total_records
          : projectArray.length;

      console.log("Fetched projects:", projectArray);

      setProjects(projectArray);
      setFilteredProjects(projectArray);
      setSortedProjects(projectArray);
      setTotalEntries(total);
      setProjectError(null);
    } else if (error) {
      setProjectError(error.message || "Projects API is not responding");
      setProjects([]);
      setFilteredProjects([]);
      setSortedProjects([]);
    }
  }, [data, error]);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      refetch();
    } else if (sessionStatus === "unauthenticated") {
      setProjectError("Please log in to view projects.");
    }
  }, [sessionStatus]);

  useEffect(() => {
    const checkReturnFromTypeActivity = async () => {
      const preserveTypeActivities = sessionStorage.getItem(
        "preserveTypeActivities"
      );
      const savedFormData = sessionStorage.getItem("projectFormData");
      const returnToProjectFlag = sessionStorage.getItem("returnToProject");

      // Only auto-open if we have both the preserve flag and saved form data,
      // or if an explicit return flag was set by navigation.
      if (
        sessionStatus === "authenticated" &&
        ((preserveTypeActivities && savedFormData) || returnToProjectFlag)
      ) {
        // Automatically open the side form
        await openSideForm("create");
      }
    };

    if (sessionStatus === "authenticated") {
      checkReturnFromTypeActivity();
      refetch();
    } else if (sessionStatus === "unauthenticated") {
      setProjectError("Please log in to view projects.");
    }
  }, [sessionStatus]);

  useEffect(() => {
    const filtered = filterProjects(projects);
    setFilteredProjects(filtered);
    setTotalEntries(filtered.length);
    setCurrentPage(1);
  }, [projects, filterStatus]);

  useEffect(() => {
    setSortedProjects(sortProjects(filteredProjects));
  }, [filteredProjects, sortField, sortDirection]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isMenuOpen && !target.closest(".main-menu")) {
        setIsMenuOpen(false);
      }
      if (isStatusDropdownOpen && !target.closest(".status-dropdown")) {
        setIsStatusDropdownOpen(false);
      }
      if (actionMenuOpen && !target.closest(".action-menu")) {
        setActionMenuOpen(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen, isStatusDropdownOpen, actionMenuOpen]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedProjects.length);
  const currentProjects = sortedProjects.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedProjects.length / itemsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const SortableHeader: React.FC<{
    field: SortField;
    children: React.ReactNode;
  }> = ({ field, children }) => (
    <th
      className="px-2 text-left text-sm font-medium text-gray-500 dark:text-[#e3e3e3] "
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        <div className="text-gray-400 text-sm mt-[-2px] hover:text-black">
          <span className="font-medium text-[10px] ml-[1px] ">&#8597;</span>{" "}
        </div>
      </div>
    </th>
  );

  const ShimmerRow = () => (
    <tr>
      <td className="pl-2 py-2"></td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full"></div>
      </td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
      </td>
    </tr>
  );

  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-300">
          Please log in to view projects.
        </p>
      </div>
    );
  }
  const [selectedEntries, setSelectedEntries] = useState(10);
  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const highlightMatch = (text: string) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 text-black">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };
  // ------------------ STATES ------------------
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "id",
    "client_name",
    "project_name",
    "circle",
    "type",
    "activity",
  ]);
  const allColumns: {
    key: string;
    label: string;
    render?: (project: Project, index: number) => React.ReactNode;
  }[] = [
    {
      key: "id",
      label: "Sr. No.",
      render: (_, idx) => highlightMatch(String(startIndex + idx + 1)),
    },
    {
      key: "client_name",
      label: "Client Name",
      render: (p) => highlightMatch(p.client?.company_name || "-"),
    },
    {
      key: "project_name",
      label: "Projects",
      render: (p) => highlightMatch(p.name || "-"),
    },
    {
      key: "circle",
      label: "Circle",
      render: (p) =>
        highlightMatch(p.circle?.map((c) => c.name).join(", ") || "-"),
    },
    {
      key: "type",
      label: "Type",
      render: (p) =>
        highlightMatch(p.type?.map((t) => t.name).join(", ") || "-"),
    },
    {
      key: "activity",
      label: "Activity",
      render: (p) =>
        highlightMatch(
          p.type
            ?.flatMap((t) => t.activity?.map((act) => act.name) || [])
            .join(", ") || "-"
        ),
    },
  ];
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<string[]>([]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);
  const searchRef = useRef<HTMLTableCellElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsEntriesDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  // For Client Name dropdown
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);

  // For Circle dropdown
  const [isCircleDropdownOpen, setIsCircleDropdownOpen] = useState(false);

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleStatusDropdown}
              className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>Project List</span>
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isStatusDropdownOpen && (
              <div className="absolute left-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    onClick={() => handleStatusFilter("all")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      filterStatus === "all"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => handleStatusFilter("active")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      filterStatus === "active"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Active
                  </button>
                  <button
                    onClick={() => handleStatusFilter("inactive")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      filterStatus === "inactive"
                        ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Inactive
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex space-x-1">
          {/* <button className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-1 text-sm">
                        <span>Add Filter</span>
                        <span className="bg-white dark:bg-gray-600 text-xs px-1 rounded">
                            +
                        </span>
                    </button> */}
          <button
            onClick={() => openSideForm("create")}
            className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center  text-xs "
          >
            <span>New</span>
            <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
              +
            </span>
          </button>
          <div className="relative bg-[#fafafa] main-menu">
            <button
              onClick={toggleMenu}
              className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    onClick={handleImport}
                    className="w-full text-left px-4 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3.5 h-3.5 font-normal mt-1 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                          />
                        </svg>
                      </div>
                      <div>Import</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExport}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="flex gap-2">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3.5 h-3.5 mt-1 text-blue-600 font-normal"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 8l-4-4m0 0L8 8m4-4v12"
                          />
                        </svg>
                      </div>
                      <div>Export</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
        <div className="overflow-x-auto overflow-visible">
          <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2">
            <thead className="bg-[#F4F8FB] dark:bg-gray-700">
              <tr>
                <th className="pl-2 w-10 text-right text-xs font-medium text-gray-500 dark:text-gray-300">
                  <img
                    src="/images/icon/customize-icon.svg"
                    alt="customize-icon"
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setShowColumnModal(true)}
                  />
                </th>

                {selectedColumns.map((colKey) => {
                  const col = allColumns.find((c) => c.key === colKey);
                  return (
                    <SortableHeader key={colKey} field={col?.key as SortField}>
                      {col?.label}
                    </SortableHeader>
                  );
                })}
                <th className="px-2 text-left text-sm font-medium text-gray-500 dark:text-[#e3e3e3] ">
                  Action
                </th>
                <th
                  ref={searchRef}
                  className="px-2 w-20 text-right text-xs font-medium text-gray-500 dark:text-gray-300 relative"
                >
                  <div className="flex items-center gap-1">
                    <svg
                      onClick={() => setIsSearchOpen(!isSearchOpen)}
                      className="w-3 h-3 text-gray-600 cursor-pointer hover:text-gray-800"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                        clipRule="evenodd"
                      />
                    </svg>

                    {isSearchOpen && (
                      <>
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search..."
                          className="ml-1 px-2 py-0.5 text-xs border border-[#e3e3e3] rounded focus:outline-none"
                        />
                      </>
                    )}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {isLoadingProjects ? (
                Array.from({ length: 15 }).map((_, index) => (
                  <ShimmerRow key={index} />
                ))
              ) : projectError ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-4 text-center text-red-500 dark:text-red-400"
                  >
                    Error: {projectError}
                  </td>
                </tr>
              ) : currentProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                  >
                    No projects available.
                  </td>
                </tr>
              ) : (
                currentProjects.map((project, index) => (
                  <tr
                    onClick={() => handleRowClick(project.id)}
                    key={project.id}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-[#e3e3e3] ${
                      project.client.is_active === 0
                        ? "text-gray-400 dark:text-gray-500"
                        : "text-gray-900 dark:text-gray-100"
                    }`}
                  >
                    <td className="pl-2"></td>
                    {selectedColumns.map((colKey) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <td key={colKey} className="px-2 text-sm text-gray-600">
                          {col?.render
                            ? col.render(project, index)
                            : (project as any)[colKey]}
                        </td>
                      );
                    })}
                    <td
                      className="px-2 text-sm text-gray-600"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative action-menu">
                        <button
                          onClick={() => toggleActionMenu(project.id)}
                          className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 relative"
                          disabled={isProcessing}
                        >
                          {isProcessing && actionMenuOpen === project.id ? (
                            <div className=" px-2 animate-spin rounded-full  border-t-1 border-b-1 border-[#e3e3e3]"></div>
                          ) : (
                            <img
                              src="/images/icon/action-icon.svg"
                              alt="More actions"
                              className="w-4 h-4"
                            />
                          )}
                        </button>

                        {actionMenuOpen === project.id && (
                          <div
                            className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50"
                            style={{
                              top: "100%",
                            }}
                          >
                            <div className="py-1 flex flex-col">
                              <button
                                onClick={() =>
                                  handleProjectAction("View", project.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                View
                              </button>
                              {/* {project.client.is_active === 1 && (<> */}
                              <button
                                onClick={() =>
                                  handleProjectAction("Edit", project.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                Edit
                              </button>

                              <button
                                onClick={() =>
                                  handleProjectAction("Delete", project.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                Delete
                              </button>
                              {/* </>)} */}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {showColumnModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4  flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center mb-1 mx-4">
                <h2 className="text-[18px] text-[#1763D0] font-medium">
                  Customize Columns
                </h2>
                <button
                  className="text-[#A7A7A7] hover:text-gray-600 text-sm py-[2px] border border-[#e3e3e3] rounded px-2"
                  onClick={() => setShowColumnModal(false)}
                >
                  ✕
                </button>
              </div>

              {/* Divider below heading */}
              <div className="h-px bg-[#e5edf9] mb-2"></div>

              {/* Main Content */}
              <div className="flex gap-3 flex-1 overflow-y-auto mx-4">
                {/* Available Columns */}
                <div className="w-1/2">
                  <h3 className="font-normal text-black mb-3 text-md">
                    Available Columns
                  </h3>

                  <div className="space-y-1 max-h-64 overflow-y-auto  p-2 ">
                    {allColumns.map((col) => (
                      <label
                        key={col.key}
                        className="flex items-center space-x-2 text-[14px]  text-black font-normal"
                      >
                        <input
                          type="checkbox"
                          checked={tempColumns.includes(col.key)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setTempColumns((prev) => [...prev, col.key]);
                            } else {
                              setTempColumns((prev) =>
                                prev.filter((c) => c !== col.key)
                              );
                            }
                          }}
                          className="border border-[#B5B5B5] shadow-[0px_4px_4px_0px_#BBBBBB]"
                        />

                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Vertical Divider */}
                <div className="w-px bg-[#e5edf9]"></div>

                {/* Selected Columns */}
                <div className="w-1/2">
                  <h3 className="font-normal text-black text-[16px] mb-0">
                    Selected Columns
                  </h3>
                  <div className="text-[10px] text-black font-ligh mb-1.5 mt-[-6px]">
                    Drag to Reorder
                  </div>
                  <div className="space-y-1 max-h-64 overflow-y-auto  ">
                    {tempColumns.map((colKey, idx) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <span
                          key={colKey}
                          className="flex w-fit gap-2 text-black border border-[#e3e3e3] font-normal text-[10px] items-center px-2 rounded-full cursor-move"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData(
                              "text/plain",
                              idx.toString()
                            );
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const fromIdx = Number(
                              e.dataTransfer.getData("text/plain")
                            );
                            const toIdx = idx;
                            if (fromIdx === toIdx) return;
                            setTempColumns((prev) => {
                              const updated = [...prev];
                              const [removed] = updated.splice(fromIdx, 1);
                              updated.splice(toIdx, 0, removed);
                              return updated;
                            });
                          }}
                        >
                          <span className="cursor-move">{col?.label}</span>
                          <button
                            onClick={() =>
                              setTempColumns((prev) =>
                                prev.filter((c) => c !== colKey)
                              )
                            }
                            className="text-[#A7A7A7] text-[8px]"
                          >
                            ✕
                          </button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-2 mt-4 px-4 pb-2">
                <button
                  className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                  onClick={() => setShowColumnModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  onClick={() => {
                    setSelectedColumns(tempColumns);
                    setShowColumnModal(false);
                  }}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}
        {sortedProjects.length > 0 && (
          <div className="flex border-t border-[#e3e3e3] flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:text-white text-xs gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-light text-xs">
                Showing {startIndex + 1}-{endIndex} of {sortedProjects.length}{" "}
                entries
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3">
                  Entries per page:
                </span>

                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() =>
                      setIsEntriesDropdownOpen(!isEntriesDropdownOpen)
                    }
                    className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-[#5C5C5C] font-light text-xs hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <span>{itemsPerPage}</span>
                    <svg
                      className={`w-3.5 h-3.5 text-[#5C5C5C] font-thin transform transition-transform ${
                        isEntriesDropdownOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {isEntriesDropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-12 bg-white dark:bg-gray-800 rounded-sm shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                      <div className="py-1">
                        {[5, 10, 20, 50, 100, 200].map((value) => (
                          <button
                            key={value}
                            onClick={() => {
                              setItemsPerPage(value);
                              setIsEntriesDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${
                              itemsPerPage === value
                                ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>
              <p className="px-2 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light">
                {currentPage} of {totalPages} Pages
              </p>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading Overlay for Form Preparation */}
      {isProcessing && !isSideFormOpen && <LoadingOverlay />}
      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${isSideFormOpen ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <div
          className={`fixed inset-0 bg-black transition-opacity duration-300 ${isSideFormOpen ? "bg-opacity-50" : "bg-opacity-0"}`}
          onClick={closeSideForm}
        ></div>

        <div
          className={`fixed right-0 top-14 bottom-0 h-[calc(100vh-3.5rem)]  w-full sm:w-[400px] md:w-[480px] max-w-[90vw]  bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out ${
            isSideFormOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#e3e3e3] dark:border-[#e5e5e5] bg-white dark:bg-gray-800">
              <div className="text-md font-medium text-[#1763D0] dark:text-[#1753d0]">
                {getFormTitle()}
              </div>
              <button
                onClick={closeSideForm}
                className="p-1 text-sm text-[#A7A7A7] border border-[#e3e3e3] hover:text-[#a8a8a8] dark:hover:text-gray-300 rounded-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-1 px-3 py-1 overflow-y-auto">
              {isSideFormLoading ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : formMode === "view" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Client Name
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedProject?.client?.company_name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Project Name
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedProject?.name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedProject?.circle?.map((c) => c.name).join(", ") ||
                        "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Type/Activity
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {Object.entries(selectedTypeActivities).map(
                        ([type, activities]) => (
                          <div key={type} className="mb-0.5">
                            <div className="font-medium">{type}:</div>
                            <div className="ml-1 text-black dark:text-gray-400">
                              {activities.join(", ")}
                            </div>
                          </div>
                        )
                      )}
                      {selectedProject?.type?.map((type, index) => (
                        <div key={index} className="mb-1">
                          <div className="font-medium">{type.name}:</div>
                          <div className="ml-1 text-black dark:text-gray-400">
                            {type.activity?.map((act) => act.name).join(", ") ||
                              "No activities"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#071C50] font-semibold text-base mb-5 mt-8">
                      Publish By
                    </div>
                    <div className="flex justify-between items-center ">
                      <div className="  text-black font-normal text-medium ">
                        User
                      </div>
                      <div className="text-black flex font-normal text-medium gap-3">
                        <div>karanveer@atvantiq.com</div>
                        <div>|</div>
                        <div>Admin</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  id="projectForm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (formMode === "create") {
                      handleCreateProject();
                    } else if (formMode === "edit") {
                      handleUpdateProject();
                    }
                  }}
                  className="h-full flex flex-col"
                >
                  <div className="space-y-3 flex-1">
                    {/* Client Name Custom Dropdown */}
                    <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
                      <label>Client Name</label>
                      <div className="relative">
                        <button
                          type="button"
                          disabled={clients.length === 0}
                          onClick={() =>
                            setIsClientDropdownOpen(!isClientDropdownOpen)
                          }
                          className={`flex items-center justify-between w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] rounded px-2 text-[13px] font-normal
        ${selectedClientId ? "text-black" : "text-[#b1b1b1]"}
        ${clients.length === 0 ? "cursor-not-allowed" : "cursor-pointer"}
          focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0]
      `}
                        >
                          <span>
                            {clients.length === 0
                              ? "No Clients Available"
                              : selectedClientId
                                ? clients.find(
                                    (c) => c.id.toString() === selectedClientId
                                  )?.company_name
                                : "Select Client"}
                          </span>
                          <svg
                            className={`w-3 h-3 text-[#B1B1B1] ${isClientDropdownOpen ? "rotate-180" : ""}`}
                            viewBox="0 0 10 6"
                            fill="currentColor"
                          >
                            <polygon points="0,0 10,0 5,6" />
                          </svg>
                        </button>

                        {isClientDropdownOpen && clients.length > 0 && (
                          <div className="absolute left-0 mt-[4px] w-full bg-white rounded-md shadow-lg border border-[#e3e3e3] z-50">
                            <div className="py-1 max-h-56 overflow-y-auto">
                              {clients.map((client) => (
                                <button
                                  key={client.id}
                                  onClick={() => {
                                    setSelectedClientId(client.id.toString());
                                    setFormData((prev) => ({
                                      ...prev,
                                      client_name: client.company_name,
                                    }));
                                    setSelectedTypeActivities({});
                                    setTypeActivities({});
                                    setIsClientDropdownOpen(false);
                                  }}
                                  className={`w-full text-left px-4 py-1 text-sm hover:bg-gray-100 ${
                                    selectedClientId === client.id.toString()
                                      ? "bg-blue-50 text-blue-700"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {client.company_name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Project Name
                      </label>
                      <input
                        type="text"
                        name="project_name"
                        value={projectName}
                        onChange={(e) => {
                          setProjectName(e.target.value);
                          setFormData((prev) => ({
                            ...prev,
                            project_name: e.target.value,
                          }));
                        }}
                        placeholder="Enter project name"
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
                      <label className="block mb-0.5 text-sm font-normal text-black dark:text-gray-400">
                        Circle
                      </label>

                      {/* Button that shows current selection */}
                      <div className="relative">
                        <button
                          type="button"
                          disabled={circles.length === 0}
                          onClick={() =>
                            setIsCircleDropdownOpen(!isCircleDropdownOpen)
                          }
                          className={`flex items-center justify-between w-full min-h-[34px] sm:min-h-[38px] px-2 py-2 border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm text-xs font-normal
        ${selectedCircleId ? "text-black dark:text-white" : "text-[#b1b1b1]"}
        ${circles.length === 0 ? "cursor-not-allowed" : "cursor-pointer"}
        focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0]`}
                        >
                          <span>
                            {circles.length === 0
                              ? "No Circles Available"
                              : selectedCircleId
                                ? circles.find((c) => c.id === selectedCircleId)
                                    ?.name
                                : "Select Circle"}
                          </span>
                          <svg
                            className={`w-3 h-3 text-[#B1B1B1] transition-transform ${
                              isCircleDropdownOpen ? "rotate-180" : ""
                            }`}
                            viewBox="0 0 10 6"
                            fill="currentColor"
                          >
                            <polygon points="0,0 10,0 5,6" />
                          </svg>
                        </button>

                        {/* Dropdown menu */}
                        {isCircleDropdownOpen && circles.length > 0 && (
                          <div className="absolute left-0 mt-1 w-full bg-white dark:bg-gray-700 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#444] z-50">
                            <div className="py-1 max-h-56 overflow-y-auto">
                              {circles.map((circle) => (
                                <button
                                  key={circle.id}
                                  type="button"
                                  onClick={() => {
                                    handleCircleChange({
                                      target: { value: String(circle.id) },
                                    });
                                    setIsCircleDropdownOpen(false);
                                  }}
                                  className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-600 ${
                                    selectedCircleId === circle.id
                                      ? "bg-blue-50 text-blue-700 dark:bg-blue-600 dark:text-white"
                                      : "text-gray-700 dark:text-gray-200"
                                  }`}
                                >
                                  {circle.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* No circles fallback */}
                      {circles.length === 0 && (
                        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          No circles available
                        </div>
                      )}
                    </div>

                    {/* <div className="space-y-3"> */}
                    {/* Display selected type/activities
                      {Object.keys(selectedTypeActivities).length > 0 && (
                        <div className="border border-gray-200 dark:border-gray-600 rounded-md p-4">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
                            Selected Types & Activities:
                          </h4>
                          <div className="space-y-3">
                            {Object.entries(selectedTypeActivities).map(
                              ([type, activities]) => (
                                <div
                                  key={type}
                                  className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md"
                                >
                                  <div className="font-medium text-sm text-[#1763D0] dark:text-blue-400 mb-2">
                                    {type}
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {activities.map((activity, index) => (
                                      <span
                                        key={index}
                                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                      >
                                        {activity}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const newActivities = {
                                              ...selectedTypeActivities,
                                            };
                                            newActivities[type] = newActivities[
                                              type
                                            ].filter((_, i) => i !== index);
                                            if (
                                              newActivities[type].length === 0
                                            ) {
                                              delete newActivities[type];
                                            }
                                            setSelectedTypeActivities(
                                              newActivities
                                            );
                                          }}
                                          className="ml-1 text-black"
                                        >
                                          ×
                                        </button>
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )} */}

                    {/* <button
                        type="button"
                        onClick={handleAddTypeActivity}
                        disabled={!projectName.trim() || !selectedCircleId}
                        className="w-2/3 py-2 px-1 mx-auto border mt-4 border-[#1763D0] rounded-md bg-[#1763D0] text-white text-sm flex items-center justify-center gap-2 hover:bg-[#145BCC] focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span>Add Type/Activity</span>
                        {Object.keys(selectedTypeActivities).length > 0 && (
                          <span className="bg-white text-[#1763D0] text-xs px-2 py-1 rounded-full">
                            {Object.keys(selectedTypeActivities).length}
                          </span>
                        )}
                      </button> */}
                    {/* </div> */}
                    <div>
                      <div className="text-[#071C50] font-semibold text-base mb-5 mt-8">
                        Publish By
                      </div>
                      <div className="flex justify-between items-center ">
                        <div className="  text-black font-normal text-medium ">
                          User
                        </div>
                        <div className="text-black flex font-normal text-medium gap-3">
                          <div>karanveer@atvantiq.com</div>
                          <div>|</div>
                          <div>Admin</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              )}
            </div>

            <div className="flex justify-end space-x-1 px-3 py-3 border-t border-[#e3e3e3] dark:border-[#e5ee55] bg-[#f3f3f3] dark:bg-gray-800">
              {formMode !== "view" && (
                <button
                  type="submit"
                  onClick={
                    formMode === "create"
                      ? handleCreateProject
                      : handleUpdateProject
                  }
                  form="projectForm"
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  disabled={
                    isProcessing || !projectName.trim() || !selectedCircleId
                    //   Object.keys(selectedTypeActivities).length === 0
                  }
                >
                  {isProcessing
                    ? formMode === "create"
                      ? "Creating..."
                      : "Updating..."
                    : formMode === "create"
                      ? "SUBMIT"
                      : "UPDATE"}
                </button>
              )}
              <button
                type="button"
                onClick={closeSideForm}
                className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                disabled={isProcessing}
              >
                {formMode === "view" ? "CLOSE" : "CANCEL"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {deleteConfirmOpen && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Are you sure you want to delete project "{selectedProject.name}"?
              This action cannot be undone.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => handleDeleteProject(selectedProject.id)}
                disabled={isProcessing}
                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md disabled:opacity-50"
              >
                {isProcessing ? "Deleting..." : "Delete"}
              </button>
              <button
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setSelectedProject(null);
                }}
                className="flex-1 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Create New
            </h2>
            <div className="space-y-4">
              <Link
                href="/admin/client"
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
              >
                Create Client
              </Link>
              <Link
                href="/admin/circle"
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
              >
                Create Circle
              </Link>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  openSideForm("create");
                }}
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md text-center"
              >
                Create Project
              </button>
            </div>
            <button
              onClick={toggleModal}
              className="mt-4 w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
      <AlertModal
        isOpen={alertModal.isOpen}
        message={alertModal.message}
        isError={alertModal.isError}
        onClose={() =>
          setAlertModal({ isOpen: false, message: "", isError: false })
        }
      />
    </div>
  );
};

export default ProjectList;
