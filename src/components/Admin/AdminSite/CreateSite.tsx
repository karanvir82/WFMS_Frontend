"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Loader from "@/components/Loader/loader";
import { useSite } from "@/hooks/useSite";

interface Site {
  id: number;
  site_id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  circle: {
    id: number;
    code: string;
    name: string;
  } | null;
  project: {
    id: number;
    name: string;
  } | null;
  is_active: number;
  added_by: {
    id: number;
    name: string;
  } | null;
  created_at: string;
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

type SortField = "id" | "circle" | "project" | "site_id" | "name";
type SortDirection = "asc" | "desc";
type FilterStatus = "all" | "active" | "inactive";
type FormMode = "create" | "view" | "edit";

const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;
// Base URL
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";
// AlertModal component for displaying messages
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

const SiteList: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSideFormOpen, setIsSideFormOpen] = useState(false);
  const [isSideFormLoading, setIsSideFormLoading] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [filteredSites, setFilteredSites] = useState<Site[]>([]);
  const [sortedSites, setSortedSites] = useState<Site[]>([]);
  const [isLoadingSites, setIsLoadingSites] = useState(false);
  const [siteError, setSiteError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    message: string;
    isError: boolean;
  }>({ isOpen: false, message: "", isError: false });

  // Form data
  const [projects, setProjects] = useState<Project[]>([]);
  const [allCircles, setAllCircles] = useState<Circle[]>([]);
  const [filteredCircles, setFilteredCircles] = useState<Circle[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null
  );
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isLoadingCircles, setIsLoadingCircles] = useState(false);

  // Manual lat/long input states
  const [manualLatitude, setManualLatitude] = useState<string>("");
  const [manualLongitude, setManualLongitude] = useState<string>("");

  // Controlled form states
  const [formProject, setFormProject] = useState("");
  const [formCircle, setFormCircle] = useState("");
  const [formSiteId, setFormSiteId] = useState("");
  const [formName, setFormName] = useState("");
  const [formAddress, setFormAddress] = useState("");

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
      if (!session?.refreshToken)
        throw new Error(
          "We couldn’t verify your session. Please sign in to continue."
        );
      const response = await fetch(`${BASE_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      });

      if (!response.ok)
        throw new Error("Your session has expired. Please log in again.");
      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error("Error refreshing token:", error);
      setSiteError("Session expired. Please log in again.");
      setTimeout(() => router.push("/"), 2000);
      return null;
    }
  };

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token)
        throw new Error("Your session has expired. Please log in again.");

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
        throw new Error("Something went wrong. Please try again later.");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  // Fetch circles by project ID
  const fetchCirclesByProject = async (projectId: number) => {
    if (!projectId) {
      setFilteredCircles([]);
      return;
    }

    setIsLoadingCircles(true);
    try {
      const response = await apiCall(`/project/circle/${projectId}`);

      if (response.success && response.data && Array.isArray(response.data)) {
        const circlesData = response.data.map((circle: any) => ({
          id: circle.id,
          code: circle.code,
          name: circle.name,
        }));
        setFilteredCircles(circlesData);
      } else {
        setFilteredCircles([]);
        if (
          response.success &&
          (!response.data || response.data.length === 0)
        ) {
          console.log("No circles found for this project");
        }
      }
    } catch (error) {
      console.error("Error fetching circles by project:", error);
      setFilteredCircles([]);
    } finally {
      setIsLoadingCircles(false);
    }
  };

  // Handle project selection change
  const handleProjectChange = (projectValue: string) => {
    const selectedProject = projects.find((p) => p.name === projectValue);
    const projectId = selectedProject ? selectedProject.id : null;

    setSelectedProjectId(projectId);
    setFormProject(projectValue);

    if (projectId) {
      fetchCirclesByProject(projectId);
    } else {
      setFilteredCircles([]);
    }

    setFormCircle("");
  };

  // Handle manual lat/long input changes
  const handleManualLatitudeChange = (value: string) => {
    setManualLatitude(value);
    const lat = parseFloat(value);
    const lng =
      selectedLocation?.lng ||
      (manualLongitude ? parseFloat(manualLongitude) : 0);

    if (!isNaN(lat) && !isNaN(lng)) {
      setSelectedLocation({ lat, lng });
    }
  };

  const handleManualLongitudeChange = (value: string) => {
    setManualLongitude(value);
    const lng = parseFloat(value);
    const lat =
      selectedLocation?.lat ||
      (manualLatitude ? parseFloat(manualLatitude) : 0);

    if (!isNaN(lat) && !isNaN(lng)) {
      setSelectedLocation({ lat, lng });
    }
  };

  const handleRowClick = (siteId: number) => {
    handleViewSite(siteId);
  };

  const toggleModal = () => {
    if (sessionStatus !== "authenticated") {
      setSiteError("Please log in to perform this action.");
      return;
    }
    setIsModalOpen(!isModalOpen);
  };

  const openSideForm = (mode: FormMode, site?: Site) => {
    if (sessionStatus !== "authenticated") {
      setSiteError("Please log in to perform this action.");
      return;
    }
    setFormMode(mode);
    setSelectedSite(site || null);
    setIsSideFormOpen(true);

    if (mode === "create") {
      setFormProject("");
      setFormCircle("");
      setFormSiteId("");
      setFormName("");
      setFormAddress("");
      setSelectedProjectId(null);
      setFilteredCircles([]);
      setSelectedLocation(null);
      setManualLatitude("");
      setManualLongitude("");
    } else if (site) {
      setFormProject(site.project?.name || "");
      setFormCircle(site.circle?.code || "");
      setFormSiteId(site.site_id || "");
      setFormName(site.name || "");
      setFormAddress(site.address || "");
      if (site.project?.id) {
        setSelectedProjectId(site.project.id);
        fetchCirclesByProject(site.project.id);
      }
      if (site.latitude && site.longitude) {
        setSelectedLocation({ lat: site.latitude, lng: site.longitude });
        setManualLatitude(site.latitude.toString());
        setManualLongitude(site.longitude.toString());
      } else {
        setSelectedLocation(null);
        setManualLatitude("");
        setManualLongitude("");
      }
    }
  };

  const closeSideForm = () => {
    setIsSideFormOpen(false);
    setSelectedSite(null);
    setFormMode("create");
    setSelectedLocation(null);
    setSelectedProjectId(null);
    setFilteredCircles([]);
    setManualLatitude("");
    setManualLongitude("");
    setFormProject("");
    setFormCircle("");
    setFormSiteId("");
    setFormName("");
    setFormAddress("");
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

  const sortSites = (sitesToSort: Site[]) => {
    return [...sitesToSort].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case "id":
          aValue = a.id;
          bValue = b.id;
          break;
        case "project":
          aValue = a.project?.name?.toLowerCase() || "";
          bValue = b.project?.name?.toLowerCase() || "";
          break;
        case "circle":
          aValue = a.circle?.code?.toLowerCase() || "";
          bValue = b.circle?.code?.toLowerCase() || "";
          break;
        case "site_id":
          aValue = a.site_id?.toLowerCase() || "";
          bValue = b.site_id?.toLowerCase() || "";
          break;
        case "name":
          aValue = a.name?.toLowerCase() || "";
          bValue = b.name?.toLowerCase() || "";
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

  const toggleActionMenu = (siteId: number) => {
    setActionMenuOpen(actionMenuOpen === siteId ? null : siteId);
  };

  const filterSites = (sitesToFilter: Site[]) => {
    if (filterStatus === "all") {
      return sitesToFilter;
    } else if (filterStatus === "active") {
      return sitesToFilter.filter((site) => site.is_active === 1);
    } else {
      return sitesToFilter.filter((site) => site.is_active === 0);
    }
  };

  const handleExport = () => {
    console.log("Export clicked");
    setIsMenuOpen(false);
  };

  const handleCreateSite = async () => {
    if (sessionStatus !== "authenticated") {
      setSiteError("Please log in to create a site.");
      return;
    }
    setIsProcessing(true);

    try {
      const selectedProject = projects.find((p) => p.name === formProject);
      const selectedCircle = filteredCircles.find((c) => c.code === formCircle);

      const siteData = {
        project_id: selectedProject?.id,
        circle_id: selectedCircle?.id,
        site_id: formSiteId,
        name: formName,
        address: formAddress,
        latitude: selectedLocation?.lat || null,
        longitude: selectedLocation?.lng || null,
      };

      const response = await apiCall("/site/create", {
        method: "POST",
        body: JSON.stringify(siteData),
      });

      if (response.success) {
        await refetch();
        closeSideForm();

        // alert("Site created successfully");
        setAlertModal({
          isOpen: true,
          message: "Site created successfully",
          isError: false,
        });
      } else {
        throw new Error("Failed to create site");
      }
    } catch (error) {
      // alert("Error creating site");
      setAlertModal({
        isOpen: true,
        message: "Failed to create client",
        isError: true,
      });
      console.error("Create site error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSiteAction = async (action: string, siteId: number) => {
    if (sessionStatus !== "authenticated") {
      setSiteError("Please log in to perform this action.");
      return;
    }
    setActionMenuOpen(null);

    if (action === "View") {
      await handleViewSite(siteId);
    } else if (action === "Edit") {
      await handleEditSite(siteId);
    } else if (action === "Delete") {
      setSelectedSite(sites.find((s) => s.id === siteId) || null);
      setDeleteConfirmOpen(true);
    }
  };

  const handleViewSite = async (siteId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/site/${siteId}`);

      if (response.success && response.data) {
        openSideForm("view", response.data);
      } else {
        throw new Error(
          "We couldn’t load the site information. Please try again later."
        );
      }
    } catch (error) {
      // alert("Error Loading site details");
      setAlertModal({
        isOpen: true,
        message:
          "No Site found. Please check your connection or try again later.",
        isError: true,
      });
      console.error("View site error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    }
  };

  const handleEditSite = async (siteId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/site/${siteId}`);

      if (response.success && response.data) {
        openSideForm("edit", response.data);
      } else {
        throw new Error("Failed to fetch site");
      }
    } catch (error) {
      // alert("Error loading site details");
      setAlertModal({
        isOpen: true,
        message: "Unable to load Site details. Please try again later.",
        isError: true,
      });
      console.error("Edit site error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    }
  };

  const handleDeleteSite = async (siteId: number) => {
    if (sessionStatus !== "authenticated") {
      setSiteError("Please log in to delete a site.");
      return;
    }
    setIsProcessing(true);

    try {
      const response = await apiCall(`/site/${siteId}`, {
        method: "DELETE",
      });

      if (response.success) {
        setSites((prev) =>
          prev.map((s) => (s.id === siteId ? { ...s, is_active: 0 } : s))
        );
        setDeleteConfirmOpen(false);
        setSelectedSite(null);
        // alert("Site deleted successfully");
        setAlertModal({
          isOpen: true,
          message: "Site deleted successfully",
          isError: false,
        });
      } else {
        throw new Error("Failed to delete site");
      }
    } catch (error) {
      // alert("Error deleting site");
      setAlertModal({
        isOpen: true,
        message: "Failed to delete Site",
        isError: true,
      });
      console.error("Delete site error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateSite = async () => {
    if (!selectedSite || sessionStatus !== "authenticated") return;

    setIsProcessing(true);

    try {
      const siteData = {
        project_id: selectedSite.project?.id,
        circle_id: selectedSite.circle?.id,
        site_id: formSiteId || selectedSite.site_id,
        name: formName || selectedSite.name,
        address: formAddress || selectedSite.address,
        latitude: selectedLocation?.lat || selectedSite.latitude,
        longitude: selectedLocation?.lng || selectedSite.longitude,
      };

      const response = await apiCall(`/site/${selectedSite.id}`, {
        method: "PUT",
        body: JSON.stringify(siteData),
      });

      if (response.success) {
        await refetch();
        closeSideForm();
        // alert("Site updated successfully");
        setAlertModal({
          isOpen: true,
          message: "Client updated successfully",
          isError: false,
        });
      } else {
        throw new Error("Failed to update site");
      }
    } catch (error) {
      // alert("Error updating site");
      setAlertModal({
        isOpen: true,
        message: "Failed to update client",
        isError: true,
      });
      console.error("Update site error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getFormTitle = () => {
    switch (formMode) {
      case "create":
        return "Create Site";
      case "view":
        return "View Site";
      case "edit":
        return "Edit Site";
      default:
        return "Site";
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedLocation({ lat, lng });
    setManualLatitude(lat.toString());
    setManualLongitude(lng.toString());
  };
  // const { data, isLoading, error, refetch } = useSite();

  //   const fetchSites = async () => {
  //     if (sessionStatus !== "authenticated") {
  //       setSiteError("Please log in to fetch sites.");
  //       return;
  //     }
  //     setIsLoadingSites(true);
  //     setSiteError(null);

  //     try {
  //       const response = await apiCall("/site/all");

  //       if (response.success && response.data) {
  //         console.log("Fetched sites:", response.data.sites);
  //         setSites(response.data.sites || []);
  //         setFilteredSites(response.data.sites || []);
  //         setSortedSites(response.data.sites || []);
  //         setTotalEntries(response.data.total_records || 0);
  //       } else {
  //         throw new Error(
  //           "We couldn’t load the site information. Please try again later."
  //         );
  //       }
  //     } catch (err) {
  //       setSiteError("Something went wrong. Please try again later.");
  //       setSites([]);
  //       setFilteredSites([]);
  //       setSortedSites([]);
  //     } finally {
  //       setIsLoadingSites(false);
  //     }
  //   };
  const { data, isLoading, isFetching, error, refetch } = useSite(); // use isFetching too to detect active refetches

  // combine react-query loading signals so UI shows shimmer during initial load or background refetch
  const loading = Boolean(isLoading || isFetching);

  useEffect(() => {
    if (data?.success && data.data) {
      // API may return data as an array or as an object containing { sites: Site[], total_records }
      const payload: any = data.data;
      const siteArray: Site[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.sites)
          ? payload.sites
          : [];

      const total = Array.isArray(payload)
        ? payload.length
        : typeof payload?.total_records === "number"
          ? payload.total_records
          : siteArray.length;

      console.log("Fetched sites:", siteArray);
      setSites(siteArray);
      setFilteredSites(siteArray);
      setSortedSites(siteArray);
      setTotalEntries(total);
    } else if (error) {
      setSiteError(error.message);
      setSites([]);
      setFilteredSites([]);
      setSortedSites([]);
    }
  }, [data, error]);

  // Remove the isLoadingSites state and use the hook's isLoading directly
  // const { data, isLoading: isLoadingSites, error, refetch } = useSites();

  // Update your session effect to use refetch
  useEffect(() => {
    if (sessionStatus === "authenticated") {
      const doRefetch = async () => {
        try {
          await refetch();
        } catch (err) {
          console.error("Error refetching sites:", err);
          setSiteError(
            err instanceof Error ? err.message : "Failed to load sites."
          );
        }
      };

      void doRefetch();
    } else if (sessionStatus === "unauthenticated") {
      setSiteError("Please log in to view sites.");
    }
  }, [sessionStatus]);
  const fetchProjectsAndCircles = async () => {
    if (sessionStatus !== "authenticated") {
      setSiteError("Please log in to fetch projects and circles.");
      return;
    }
    try {
      const projectsResponse = await apiCall("/project/all");
      if (projectsResponse.success && projectsResponse.data) {
        const projectsData = projectsResponse.data.projects.map(
          (project: any) => ({
            id: project.id,
            name: project.name,
          })
        );
        setProjects(projectsData);
      }

      const circlesResponse = await apiCall("/circle/all");
      if (circlesResponse.success && circlesResponse.data) {
        const circlesData = circlesResponse.data.circles.map((circle: any) => ({
          id: circle.id,
          code: circle.code,
          name: circle.name,
        }));
        setAllCircles(circlesData);
      }
    } catch (error) {
      console.error("Error fetching projects/circles:", error);
      setProjects([]);
      setAllCircles([]);
    }
  };

  //   useEffect(() => {
  //     if (sessionStatus === "authenticated") {
  //       fetchSites();
  //       fetchProjectsAndCircles();
  //     } else if (sessionStatus === "unauthenticated") {
  //       setSiteError("Please log in to view sites.");
  //     }
  //   }, [sessionStatus]);

  useEffect(() => {
    const filtered = filterSites(sites);
    setFilteredSites(filtered);
    setTotalEntries(filtered.length);
    setCurrentPage(1);
  }, [sites, filterStatus]);

  useEffect(() => {
    setSortedSites(sortSites(filteredSites));
  }, [filteredSites, sortField, sortDirection]);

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
  const endIndex = Math.min(startIndex + itemsPerPage, sortedSites.length);
  const currentSites = sortedSites.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedSites.length / itemsPerPage);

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
      <td className="pl-2"></td>
      <td className="px-2 py-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full"></div>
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
      <td className="px-6 py-2">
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
          Please log in to view sites.
        </p>
      </div>
    );
  }
  // ------------------ STATES ------------------
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "id",
    "project",
    "circle",
    "site_id",
    "name",
  ]);

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<string[]>([]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);

  // ------------------ COLUMNS ------------------
  const allColumns: {
    key: SortField;
    label: string;
    render?: (site: any, index?: number) => React.ReactNode;
  }[] = [
    {
      key: "id",
      label: "Sr. No.",
      render: (_, idx) => highlightMatch(String(startIndex + idx! + 1)),
    },
    {
      key: "project",
      label: "Project",
      render: (s) => highlightMatch(s.project?.name || "-"),
    },
    {
      key: "circle",
      label: "Circle",
      render: (s) => highlightMatch(s.circle?.code || "-"),
    },
    {
      key: "site_id",
      label: "Site ID",
      render: (s) => highlightMatch(s.site_id),
    },
    {
      key: "name",
      label: "Site Name",
      render: (s) => highlightMatch(s.name),
    },
  ];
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

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <div className="relative status-dropdown">
            <button
              onClick={toggleStatusDropdown}
              className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <span>Site List</span>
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
        <div className="flex items-center space-x-1">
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
                <th className="pl-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">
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
              {loading ? (
                Array.from({ length: 15 }).map((_, index) => (
                  <ShimmerRow key={index} />
                ))
              ) : siteError ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-4 text-center text-red-500 dark:text-red-400"
                  >
                    Error: {siteError}
                  </td>
                </tr>
              ) : currentSites.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                  >
                    No sites available.
                  </td>
                </tr>
              ) : (
                currentSites.map((site, index) => (
                  <tr
                    onClick={() => handleRowClick(site.id)}
                    key={site.id}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${site.is_active === 0 ? "text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-gray-100"}`}
                  >
                    <td className="pl-2"></td>
                    {selectedColumns.map((colKey) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <td key={colKey} className="px-2 text-sm text-gray-600">
                          {col?.render
                            ? col.render(site, index)
                            : (site as any)[colKey]}
                        </td>
                      );
                    })}
                    <td
                      className="px-2 text-sm text-gray-600"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative action-menu">
                        <button
                          onClick={() => toggleActionMenu(site.id)}
                          className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                          disabled={isProcessing}
                        >
                          <img
                            src="/images/icon/action-icon.svg"
                            alt="More actions"
                            className="w-4 h-4"
                          />
                        </button>

                        {actionMenuOpen === site.id && (
                          <div
                            className="absolute mb-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50"
                            style={{ top: "100%" }}
                          >
                            <div className="py-1 flex flex-col">
                              <button
                                onClick={() =>
                                  handleSiteAction("View", site.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                View
                              </button>
                              {site.is_active === 1 && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleSiteAction("Edit", site.id)
                                    }
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                                    disabled={isProcessing}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleSiteAction("Delete", site.id)
                                    }
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    disabled={isProcessing}
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-2"></td>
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

        {sortedSites.length > 0 && (
          <div className="flex border-t border-[#e3e3e3] flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:text-white text-xs gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-light text-xs">
                Showing {startIndex + 1}-{endIndex} of {sortedSites.length}{" "}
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
                      className={`w-3.5 h-3.5 font-thin text-[#5C5C5C] transform transition-transform ${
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
                        {[10, 20, 50, 100, 200].map((value) => (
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
                      Project
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedSite?.project?.name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Circle
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedSite?.circle?.code || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Site ID
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedSite?.site_id || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Site Name
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedSite?.name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Site Address
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedSite?.address || "-"}
                    </div>
                  </div>

                  {selectedSite?.latitude && selectedSite?.longitude && (
                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Location
                      </label>
                      <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                        Lat: {selectedSite.latitude}, Lng:{" "}
                        {selectedSite.longitude}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Status
                    </label>
                    <div className="w-full py-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-thin ${
                          selectedSite?.is_active === 1
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }`}
                      >
                        {selectedSite?.is_active === 1 ? "Active" : "Inactive"}
                      </span>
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
                <div className="h-full flex flex-col">
                  <div className="space-y-3 flex-1">
                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Project
                      </label>
                      {formMode === "edit" ? (
                        <div className="w-full px-1 py-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black dark:text-gray-100 text-xs">
                          {formProject || "-"}
                        </div>
                      ) : (
                        <select
                          value={formProject}
                          onChange={(e) => handleProjectChange(e.target.value)}
                          className={`w-full px-1 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white text-xs
    ${!formProject ? "text-[#b1b1b1]" : "text-black dark:text-white"}`}
                          required
                        >
                          <option value="">Select Project</option>
                          {projects.map((project) => (
                            <option key={project.id} value={project.name}>
                              {project.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Circle
                      </label>
                      {formMode === "edit" ? (
                        <div className="w-full px-1 py-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black dark:text-gray-100 text-xs">
                          {formCircle || "-"}
                        </div>
                      ) : (
                        <select
                          value={formCircle}
                          onChange={(e) => setFormCircle(e.target.value)}
                          className={`w-full px-1 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white text-xs
    ${!formCircle ? "text-[#b1b1b1]" : "text-black dark:text-white"}`}
                          required
                          disabled={!selectedProjectId || isLoadingCircles}
                        >
                          <option value="">
                            {!selectedProjectId
                              ? "Select Project First"
                              : isLoadingCircles
                                ? "Loading Circles..."
                                : filteredCircles.length === 0
                                  ? "No circles available"
                                  : "Select Circle"}
                          </option>
                          {filteredCircles.map((circle) => (
                            <option key={circle.id} value={circle.code}>
                              {circle.code} - {circle.name}
                            </option>
                          ))}
                        </select>
                      )}
                      {selectedProjectId && !isLoadingCircles && (
                        <p className="text-xs text-gray-500 mt-1">
                          {filteredCircles.length === 0
                            ? "No circles found for this project"
                            : `${filteredCircles.length} circle${filteredCircles.length !== 1 ? "s" : ""} available`}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Site ID
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Site ID"
                        value={formSiteId}
                        onChange={(e) => setFormSiteId(e.target.value)}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Site Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Site Name"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Site Address
                      </label>
                      <textarea
                        placeholder="Enter Site Address"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        rows={2}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <div>
                        {/* Manual Latitude and Longitude Input Fields */}
                        <div className="mb-4 grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                              Latitude
                            </label>
                            <input
                              type="number"
                              step="any"
                              placeholder="Enter Latitude"
                              value={manualLatitude}
                              onChange={(e) =>
                                handleManualLatitudeChange(e.target.value)
                              }
                              className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                              Longitude
                            </label>
                            <input
                              type="number"
                              step="any"
                              placeholder="Enter Longitude"
                              value={manualLongitude}
                              onChange={(e) =>
                                handleManualLongitudeChange(e.target.value)
                              }
                              className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                            />
                          </div>
                        </div>

                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Or Select Location on Map
                        </span>

                        <div
                          className="w-full h-20 bg-gray-100 dark:bg-gray-700 rounded-md border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600"
                          onClick={() => {
                            const mockLat =
                              28.4595 + (Math.random() - 0.5) * 0.1;
                            const mockLng =
                              77.0266 + (Math.random() - 0.5) * 0.1;
                            handleMapClick(mockLat, mockLng);
                          }}
                        >
                          <div className="text-center">
                            <svg
                              className="w-8 h-8 text-gray-400 mx-auto mb-2"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <p className="text-sm text-[#b1b1b1] dark:text-[#b1b1b1]">
                              {selectedLocation
                                ? `Lat: ${selectedLocation.lat.toFixed(6)}, Lng: ${selectedLocation.lng.toFixed(6)}`
                                : "Click to select location on map"}
                            </p>
                          </div>
                        </div>

                        {selectedLocation && (
                          <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                            Selected coordinates:{" "}
                            {selectedLocation.lat.toFixed(6)},{" "}
                            {selectedLocation.lng.toFixed(6)}
                          </div>
                        )}
                      </div>
                    </div>

                    {formMode === "edit" && (
                      <div>
                        <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                          Status
                        </label>
                        <div className="w-full py-1">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-thin ${
                              selectedSite?.is_active === 1
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            }`}
                          >
                            {selectedSite?.is_active === 1
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </div>
                      </div>
                    )}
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
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-1 px-3 py-3 border-t border-[#e3e3e3] dark:border-[#e5ee55] bg-[#f3f3f3] dark:bg-gray-800">
              {formMode !== "view" && (
                <button
                  type="button"
                  onClick={
                    formMode === "create" ? handleCreateSite : handleUpdateSite
                  }
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  disabled={isProcessing}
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

      {deleteConfirmOpen && selectedSite && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Are you sure you want to delete site "{selectedSite.name}"? This
              action cannot be undone.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => handleDeleteSite(selectedSite.id)}
                disabled={isProcessing}
                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md disabled:opacity-50"
              >
                {isProcessing ? "Deleting..." : "Delete"}
              </button>
              <button
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setSelectedSite(null);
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
                href="/admin/project"
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
              >
                Create Project
              </Link>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  openSideForm("create");
                }}
                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md text-center"
              >
                Create Site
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

export default SiteList;
