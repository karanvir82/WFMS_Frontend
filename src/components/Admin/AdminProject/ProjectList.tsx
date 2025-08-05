"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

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

// Base URL
const BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";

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

    const itemsPerPage = 10;

    const [formData, setFormData] = useState({
        client_name: "",
        project_name: "",
        circle: "",
    });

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

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);
    };

    const openSideForm = async (mode: FormMode, project?: Project) => {
        if (sessionStatus !== "authenticated") {
            setProjectError("Please log in to perform this action.");
            return;
        }

        setFormMode(mode);
        //setSelectedProject(project || null);
        setIsSideFormOpen(true);

        // Check if we're returning from type/activity page FIRST
        const preserveTypeActivities = sessionStorage.getItem("preserveTypeActivities");
        const savedFormData = sessionStorage.getItem("projectFormData");
        const savedTypeActivities = sessionStorage.getItem("selectedTypeActivities");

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
        return projectsToFilter;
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
            circle_name: circles.find(c => c.id === selectedCircleId)?.name || ""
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
        try {
            setIsProcessing(true);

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
            alert("Project created successfully!");
            await fetchProjects(); // Refresh the projects list
            closeSideForm();
        } catch (error) {
            console.error("Failed to create project:", error);
            alert("Failed to create project. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    // Handle circle selection
    const handleCircleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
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
        setIsProcessing(true);
        try {
            const response = await apiCall(`/project/${projectId}`);

            if (response.success && response.data) {
                openSideForm("view", response.data);
            } else {
                throw new Error(response.message || "Failed to fetch project");
            }
        } catch (error) {
            alert(
                "Error fetching project details: " +
                (error instanceof Error ? error.message : "Unknown error")
            );
            console.error("View project error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleEditProject = async (projectId: number) => {
        setIsProcessing(true);
        try {
            const response = await apiCall(`/project/${projectId}`);

            if (response.success && response.data) {
                openSideForm("edit", response.data);
            } else {
                throw new Error(response.message || "Failed to fetch project");
            }
        } catch (error) {
            alert(
                "Error fetching project details: " +
                (error instanceof Error ? error.message : "Unknown error")
            );
            console.error("Edit project error:", error);
        } finally {
            setIsProcessing(false);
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
                await fetchProjects();
                setDeleteConfirmOpen(false);
                setSelectedProject(null);
                alert("Project deleted successfully");
            } else {
                throw new Error(response.message || "Failed to delete project");
            }
        } catch (error) {
            alert(
                "Error deleting project: " +
                (error instanceof Error ? error.message : "Unknown error")
            );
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
                await fetchProjects();
                closeSideForm();
                alert("Project updated successfully");
            } else {
                throw new Error(response.message || "Failed to update project");
            }
        } catch (error) {
            alert(
                "Error updating project: " +
                (error instanceof Error ? error.message : "Unknown error")
            );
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

    const fetchProjects = async () => {
        if (sessionStatus !== "authenticated") {
            setProjectError("Please log in to fetch projects.");
            return;
        }
        setIsLoadingProjects(true);
        setProjectError(null);

        try {
            const response = await apiCall("/project/all");

            if (response.success && response.data) {
                setProjects(response.data.projects || []);
                setFilteredProjects(response.data.projects || []);
                setSortedProjects(response.data.projects || []);
                setTotalEntries(response.data.total_records || 0);
            } else {
                throw new Error(response.message || "Failed to fetch projects");
            }
        } catch (err) {
            setProjectError(
                err instanceof Error ? err.message : "Projects API is not responding"
            );
            setProjects([]);
            setFilteredProjects([]);
            setSortedProjects([]);
        } finally {
            setIsLoadingProjects(false);
        }
    };

    useEffect(() => {
        if (sessionStatus === "authenticated") {
            fetchProjects();
        } else if (sessionStatus === "unauthenticated") {
            setProjectError("Please log in to view projects.");
        }
    }, [sessionStatus]);

    useEffect(() => {
        const checkReturnFromTypeActivity = async () => {
            const preserveTypeActivities = sessionStorage.getItem(
                "preserveTypeActivities"
            );
            if (preserveTypeActivities && sessionStatus === "authenticated") {
                // Automatically open the side form
                await openSideForm("create");
            }
        };

        if (sessionStatus === "authenticated") {
            checkReturnFromTypeActivity();
            fetchProjects();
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
            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 select-none"
            onClick={() => handleSort(field)}
        >
            <div className="flex items-center space-x-1">
                <span>{children}</span>
                <div className="flex flex-col">
                    <svg
                        className={`w-3 h-3 ${sortField === field && sortDirection === "asc" ? "text-blue-500" : "text-gray-300"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" />
                    </svg>
                    <svg
                        className={`w-3 h-3 -mt-1 ${sortField === field && sortDirection === "desc" ? "text-blue-500" : "text-gray-300"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                </div>
            </div>
        </th>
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

    return (
        <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-2">
                    <div className="relative status-dropdown">
                        <button
                            onClick={toggleStatusDropdown}
                            className="flex items-center space-x-2 text-xl font-semibold text-gray-900 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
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
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${filterStatus === "all"
                                            ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                            : "text-gray-700 dark:text-gray-300"
                                            }`}
                                    >
                                        All
                                    </button>
                                    <button
                                        onClick={() => handleStatusFilter("active")}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${filterStatus === "active"
                                            ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                            : "text-gray-700 dark:text-gray-300"
                                            }`}
                                    >
                                        Active
                                    </button>
                                    <button
                                        onClick={() => handleStatusFilter("inactive")}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${filterStatus === "inactive"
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
                <div className="flex space-x-2">
                    <button className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-1 text-sm">
                        <span>Add Filter</span>
                        <span className="bg-white dark:bg-gray-600 text-xs px-1 rounded">
                            +
                        </span>
                    </button>
                    <button
                        onClick={() => openSideForm("create")}
                        className="px-3 py-1.5 bg-[#F7AC25] hover:bg-[#E8993F] text-white font-medium rounded-md flex items-center space-x-1 text-sm"
                    >
                        <span>New</span>
                        <span className="bg-white text-xs text-[#F7AC25] px-1 rounded">
                            +
                        </span>
                    </button>

                    <div className="relative main-menu">
                        <button
                            onClick={toggleMenu}
                            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                        </button>

                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                                <div className="py-1">
                                    <button
                                        onClick={handleImport}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        Import
                                    </button>
                                    <button
                                        onClick={handleExport}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        Export
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
                <div className="overflow-x-auto overflow-visible">
                    <table className="w-full">
                        <thead className="bg-[#F4F8FB] dark:bg-gray-700">
                            <tr>
                                <SortableHeader field="id">Sr. No.</SortableHeader>
                                <SortableHeader field="client_name">Client Name</SortableHeader>
                                <SortableHeader field="project_name">Projects</SortableHeader>
                                <SortableHeader field="circle">Circle</SortableHeader>
                                <SortableHeader field="type">Type</SortableHeader>
                                <SortableHeader field="activity">Activity</SortableHeader>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {isLoadingProjects ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                                    >
                                        Loading projects...
                                    </td>
                                </tr>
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
                                        key={project.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-700"
                                    >
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {startIndex + index + 1}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.client?.company_name || "-"}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.name}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.circle?.map((c) => c.name).join(", ") || "-"}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.type?.map((t) => t.name).join(", ") || "-"}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.type
                                                ?.flatMap(
                                                    (t) => t.activity?.map((act) => act.name) || []
                                                )
                                                .join(", ") || "-"}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                                            <div className="relative action-menu">
                                                <button
                                                    onClick={() => toggleActionMenu(project.id)}
                                                    className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                                    disabled={isProcessing}
                                                >
                                                    <svg
                                                        className="w-5 h-5"
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                                    </svg>
                                                </button>

                                                {actionMenuOpen === project.id && (
                                                    <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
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

                {sortedProjects.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                        <div className="flex-1 flex justify-between sm:hidden">
                            <button
                                onClick={handlePreviousPage}
                                disabled={currentPage === 1}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>
                            <button
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    Showing results{" "}
                                    <span className="font-medium">
                                        {startIndex + 1} - {endIndex}
                                    </span>{" "}
                                    of <span className="font-medium">{totalEntries}</span> Entries
                                </p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={handlePreviousPage}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={handleNextPage}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div
                className={`fixed inset-0 z-50 transition-all duration-300 ${isSideFormOpen ? "visible opacity-100" : "invisible opacity-0"}`}
            >
                <div
                    className={`fixed inset-0 bg-black transition-opacity duration-300 ${isSideFormOpen ? "bg-opacity-50" : "bg-opacity-0"}`}
                    onClick={closeSideForm}
                ></div>

                <div
                    className={`fixed right-0 top-14 bottom-auto h-auto w-[580px] bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out ${isSideFormOpen ? "translate-x-0" : "translate-x-full"
                        }`}
                >
                    <div className="flex flex-col h-full max-h-[90vh]">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                {getFormTitle()}
                            </h2>
                            <button
                                onClick={closeSideForm}
                                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <svg
                                    className="w-5 h-5"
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

                        <div className="flex-1 px-6 py-4 overflow-y-auto">
                            {formMode === "view" ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Client Name
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedProject?.client?.company_name || "-"}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Project Name
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedProject?.name || "-"}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Circle
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedProject?.circle?.map((c) => c.name).join(", ") ||
                                                "-"}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Type/Activity
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm min-h-[100px]">
                                            {Object.entries(selectedTypeActivities).map(
                                                ([type, activities]) => (
                                                    <div key={type} className="mb-2">
                                                        <div className="font-medium">{type}:</div>
                                                        <div className="ml-4 text-gray-600 dark:text-gray-400">
                                                            {activities.join(", ")}
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                            {selectedProject?.type?.map((type, index) => (
                                                <div key={index} className="mb-2">
                                                    <div className="font-medium">{type.name}:</div>
                                                    <div className="ml-4 text-gray-600 dark:text-gray-400">
                                                        {type.activity?.map((act) => act.name).join(", ") ||
                                                            "No activities"}
                                                    </div>
                                                </div>
                                            ))}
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
                                    <div className="space-y-4 flex-1">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Client Name
                                            </label>
                                            <select
                                                name="client_name"
                                                value={selectedClientId || ""}
                                                onChange={(e) => {
                                                    const clientId = e.target.value;
                                                    setSelectedClientId(clientId);
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        client_name:
                                                            clients.find((c) => c.id.toString() === clientId)
                                                                ?.company_name || "",
                                                    }));

                                                    // Reset type activities when client changes
                                                    setSelectedTypeActivities({});
                                                    setTypeActivities({});
                                                }}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md text-sm dark:bg-gray-700 dark:text-white"
                                                required
                                            >
                                                <option value="">Select Client</option>
                                                {clients.map((client) => (
                                                    <option key={client.id} value={client.id}>
                                                        {client.company_name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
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
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Circle
                                            </label>
                                            <select
                                                name="circle"
                                                value={selectedCircleId || ""}
                                                onChange={handleCircleChange}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            >
                                                <option value="">Select Circle</option>
                                                {circles.map((circle) => (
                                                    <option key={circle.id} value={circle.id}>
                                                        {circle.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {circles.length === 0 && (
                                                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                    No circles available
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-4">
                                            {/* Display selected type/activities */}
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
                                                                    <div className="font-medium text-sm text-blue-600 dark:text-blue-400 mb-2">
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
                                                                                    className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400"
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
                                            )}

                                            <button
                                                type="button"
                                                onClick={handleAddTypeActivity}
                                                disabled={!projectName.trim() || !selectedCircleId}
                                                className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <span>Add Type/Activity</span>
                                                {Object.keys(selectedTypeActivities).length > 0 && (
                                                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                                        {Object.keys(selectedTypeActivities).length}
                                                    </span>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </div>

                        <div className="flex justify-end space-x-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                            <button
                                type="button"
                                onClick={closeSideForm}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                                disabled={isProcessing}
                            >
                                CLOSE
                            </button>
                            {formMode !== "view" && (
                                <button
                                    type="submit"
                                    form="projectForm"
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    disabled={
                                        isProcessing ||
                                        !projectName.trim() ||
                                        !selectedCircleId ||
                                        Object.keys(selectedTypeActivities).length === 0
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
        </div>
    );
};

export default ProjectList;