"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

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

type SortField = 'id' | 'circle' | 'project' | 'site_id' | 'name';
type SortDirection = 'asc' | 'desc';
type FilterStatus = 'all' | 'active' | 'inactive';
type FormMode = 'create' | 'view' | 'edit';

// Base URL
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://69.62.85.16:8000';

const SiteList: React.FC = () => {
    const { data: session, status: sessionStatus } = useSession();
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSideFormOpen, setIsSideFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<FormMode>('create');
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
    const [sortField, setSortField] = useState<SortField>('id');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

    // Form data
    const [projects, setProjects] = useState<Project[]>([]);
    const [allCircles, setAllCircles] = useState<Circle[]>([]);
    const [filteredCircles, setFilteredCircles] = useState<Circle[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number } | null>(null);
    const [isLoadingCircles, setIsLoadingCircles] = useState(false);

    // Manual lat/long input states
    const [manualLatitude, setManualLatitude] = useState<string>('');
    const [manualLongitude, setManualLongitude] = useState<string>('');

    const itemsPerPage = 10;

    // API Helper Functions
    const getAuthHeaders = () => {
        const token = session?.accessToken;
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const refreshAccessToken = async () => {
        try {
            if (!session?.refreshToken) throw new Error("No refresh token available");
            const response = await fetch(`${BASE_URL}/refresh-token`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: session.refreshToken }),
            });

            if (!response.ok) throw new Error("Failed to refresh token");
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
                    response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
                }
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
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
                    name: circle.name
                }));
                setFilteredCircles(circlesData);
            } else {
                setFilteredCircles([]);
                if (response.success && (!response.data || response.data.length === 0)) {
                    console.log('No circles found for this project');
                }
            }
        } catch (error) {
            console.error('Error fetching circles by project:', error);
            setFilteredCircles([]);
        } finally {
            setIsLoadingCircles(false);
        }
    };

    // Handle project selection change
    const handleProjectChange = (projectValue: string) => {
        const selectedProject = projects.find(p => p.name === projectValue);
        const projectId = selectedProject ? selectedProject.id : null;

        setSelectedProjectId(projectId);

        if (projectId) {
            fetchCirclesByProject(projectId);
        } else {
            setFilteredCircles([]);
        }

        if (formMode === 'edit') {
            const circleSelect = document.querySelector('select[name="circle"]') as HTMLSelectElement;
            if (circleSelect) {
                circleSelect.value = '';
            }
        }
    };

    // Handle manual lat/long input changes
    const handleManualLatitudeChange = (value: string) => {
        setManualLatitude(value);
        const lat = parseFloat(value);
        const lng = selectedLocation?.lng || (manualLongitude ? parseFloat(manualLongitude) : 0);

        if (!isNaN(lat) && !isNaN(lng)) {
            setSelectedLocation({ lat, lng });
        }
    };

    const handleManualLongitudeChange = (value: string) => {
        setManualLongitude(value);
        const lng = parseFloat(value);
        const lat = selectedLocation?.lat || (manualLatitude ? parseFloat(manualLatitude) : 0);

        if (!isNaN(lat) && !isNaN(lng)) {
            setSelectedLocation({ lat, lng });
        }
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

        if (site) {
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
                setManualLatitude('');
                setManualLongitude('');
            }
        } else {
            setSelectedProjectId(null);
            setFilteredCircles([]);
            setSelectedLocation(null);
            setManualLatitude('');
            setManualLongitude('');
        }
    };

    const closeSideForm = () => {
        setIsSideFormOpen(false);
        setSelectedSite(null);
        setFormMode('create');
        setSelectedLocation(null);
        setSelectedProjectId(null);
        setFilteredCircles([]);
        setManualLatitude('');
        setManualLongitude('');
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
            sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(newDirection);
    };

    const sortSites = (sitesToSort: Site[]) => {
        return [...sitesToSort].sort((a, b) => {
            let aValue: string | number;
            let bValue: string | number;

            switch (sortField) {
                case 'id':
                    aValue = a.id;
                    bValue = b.id;
                    break;
                case 'project':
                    aValue = a.project?.name?.toLowerCase() || '';
                    bValue = b.project?.name?.toLowerCase() || '';
                    break;
                case 'circle':
                    aValue = a.circle?.code?.toLowerCase() || '';
                    bValue = b.circle?.code?.toLowerCase() || '';
                    break;
                case 'site_id':
                    aValue = a.site_id?.toLowerCase() || '';
                    bValue = b.site_id?.toLowerCase() || '';
                    break;
                case 'name':
                    aValue = a.name?.toLowerCase() || '';
                    bValue = b.name?.toLowerCase() || '';
                    break;
                default:
                    aValue = '';
                    bValue = '';
            }

            if (sortField === 'id') {
                aValue = Number(aValue);
                bValue = Number(bValue);
            }

            if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const handleImport = () => {
        console.log('Import clicked');
        setIsMenuOpen(false);
    };

    const toggleActionMenu = (siteId: number) => {
        setActionMenuOpen(actionMenuOpen === siteId ? null : siteId);
    };

    const filterSites = (sitesToFilter: Site[]) => {
        if (filterStatus === 'all') {
            return sitesToFilter;
        } else if (filterStatus === 'active') {
            return sitesToFilter.filter(site => site.is_active === 1);
        } else {
            return sitesToFilter.filter(site => site.is_active === 0);
        }
    };

    const handleExport = () => {
        console.log('Export clicked');
        setIsMenuOpen(false);
    };

    const handleCreateSite = async (formData: {
        project: string;
        circle: string;
        site_id: string;
        site_name: string;
        site_address: string;
    }) => {
        if (sessionStatus !== "authenticated") {
            setSiteError("Please log in to create a site.");
            return;
        }
        setIsProcessing(true);

        try {
            const selectedProject = projects.find(p => p.name === formData.project);
            const selectedCircle = filteredCircles.find(c => c.code === formData.circle);

            const siteData = {
                project_id: selectedProject?.id,
                circle_id: selectedCircle?.id,
                site_id: formData.site_id,
                name: formData.site_name,
                address: formData.site_address,
                latitude: selectedLocation?.lat || null,
                longitude: selectedLocation?.lng || null
            };

            const response = await apiCall('/site/create', {
                method: 'POST',
                body: JSON.stringify(siteData)
            });

            if (response.success) {
                await fetchSites();
                closeSideForm();
                alert("Site created successfully");
            } else {
                throw new Error(response.message || 'Failed to create site');
            }

        } catch (error) {
            alert("Error creating site: " + (error instanceof Error ? error.message : 'Unknown error'));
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

        if (action === 'View') {
            await handleViewSite(siteId);
        } else if (action === 'Edit') {
            await handleEditSite(siteId);
        } else if (action === 'Delete') {
            setSelectedSite(sites.find(s => s.id === siteId) || null);
            setDeleteConfirmOpen(true);
        }
    };

    const handleViewSite = async (siteId: number) => {
        setIsProcessing(true);
        try {
            const response = await apiCall(`/site/${siteId}`);

            if (response.success && response.data) {
                openSideForm('view', response.data);
            } else {
                throw new Error(response.message || 'Failed to fetch site');
            }
        } catch (error) {
            alert("Error fetching site details: " + (error instanceof Error ? error.message : 'Unknown error'));
            console.error("View site error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleEditSite = async (siteId: number) => {
        setIsProcessing(true);
        try {
            const response = await apiCall(`/site/${siteId}`);

            if (response.success && response.data) {
                openSideForm('edit', response.data);
            } else {
                throw new Error(response.message || 'Failed to fetch site');
            }
        } catch (error) {
            alert("Error fetching site details: " + (error instanceof Error ? error.message : 'Unknown error'));
            console.error("Edit site error:", error);
        } finally {
            setIsProcessing(false);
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
                method: 'DELETE'
            });

            if (response.success) {
                await fetchSites();
                setDeleteConfirmOpen(false);
                setSelectedSite(null);
                alert("Site deleted successfully");
            } else {
                throw new Error(response.message || 'Failed to delete site');
            }
        } catch (error) {
            alert("Error deleting site: " + (error instanceof Error ? error.message : 'Unknown error'));
            console.error("Delete site error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleUpdateSite = async (updatedData: Partial<Site>) => {
        if (!selectedSite || sessionStatus !== "authenticated") return;

        setIsProcessing(true);

        try {
            const siteData = {
                project_id: updatedData.project?.id || selectedSite.project?.id,
                circle_id: updatedData.circle?.id || selectedSite.circle?.id,
                site_id: updatedData.site_id || selectedSite.site_id,
                name: updatedData.name || selectedSite.name,
                address: updatedData.address || selectedSite.address,
                latitude: selectedLocation?.lat || selectedSite.latitude,
                longitude: selectedLocation?.lng || selectedSite.longitude,
                is_active: updatedData.is_active ?? selectedSite.is_active
            };

            const response = await apiCall(`/site/${selectedSite.id}`, {
                method: 'PUT',
                body: JSON.stringify(siteData)
            });

            if (response.success) {
                await fetchSites();
                closeSideForm();
                alert("Site updated successfully");
            } else {
                throw new Error(response.message || 'Failed to update site');
            }
        } catch (error) {
            alert("Error updating site: " + (error instanceof Error ? error.message : 'Unknown error'));
            console.error("Update site error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const getFormTitle = () => {
        switch (formMode) {
            case 'create': return 'Create Site';
            case 'view': return 'View Site';
            case 'edit': return 'Edit Site';
            default: return 'Site';
        }
    };

    const handleMapClick = (lat: number, lng: number) => {
        setSelectedLocation({ lat, lng });
        setManualLatitude(lat.toString());
        setManualLongitude(lng.toString());
    };

    const fetchSites = async () => {
        if (sessionStatus !== "authenticated") {
            setSiteError("Please log in to fetch sites.");
            return;
        }
        setIsLoadingSites(true);
        setSiteError(null);

        try {
            const response = await apiCall('/site/all');

            if (response.success && response.data) {
                setSites(response.data.sites || []);
                setFilteredSites(response.data.sites || []);
                setSortedSites(response.data.sites || []);
                setTotalEntries(response.data.total_records || 0);
            } else {
                throw new Error(response.message || 'Failed to fetch sites');
            }
        } catch (err) {
            setSiteError(err instanceof Error ? err.message : "Sites API is not responding");
            setSites([]);
            setFilteredSites([]);
            setSortedSites([]);
        } finally {
            setIsLoadingSites(false);
        }
    };

    const fetchProjectsAndCircles = async () => {
        if (sessionStatus !== "authenticated") {
            setSiteError("Please log in to fetch projects and circles.");
            return;
        }
        try {
            const projectsResponse = await apiCall('/project/all');
            if (projectsResponse.success && projectsResponse.data) {
                const projectsData = projectsResponse.data.projects.map((project: any) => ({
                    id: project.id,
                    name: project.name
                }));
                setProjects(projectsData);
            }

            const circlesResponse = await apiCall('/circle/all');
            if (circlesResponse.success && circlesResponse.data) {
                const circlesData = circlesResponse.data.circles.map((circle: any) => ({
                    id: circle.id,
                    code: circle.code,
                    name: circle.name
                }));
                setAllCircles(circlesData);
            }
        } catch (error) {
            console.error('Error fetching projects/circles:', error);
            setProjects([]);
            setAllCircles([]);
        }
    };

    useEffect(() => {
        if (sessionStatus === "authenticated") {
            fetchSites();
            fetchProjectsAndCircles();
        } else if (sessionStatus === "unauthenticated") {
            setSiteError("Please log in to view sites.");
        }
    }, [sessionStatus]);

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
            if (isMenuOpen && !target.closest('.main-menu')) {
                setIsMenuOpen(false);
            }
            if (isStatusDropdownOpen && !target.closest('.status-dropdown')) {
                setIsStatusDropdownOpen(false);
            }
            if (actionMenuOpen && !target.closest('.action-menu')) {
                setActionMenuOpen(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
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

    const SortableHeader: React.FC<{ field: SortField; children: React.ReactNode }> = ({ field, children }) => (
        <th
            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 select-none"
            onClick={() => handleSort(field)}
        >
            <div className="flex items-center space-x-1">
                <span>{children}</span>
                <div className="flex flex-col">
                    <svg
                        className={`w-3 h-3 ${sortField === field && sortDirection === 'asc' ? 'text-blue-500' : 'text-gray-300'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" />
                    </svg>
                    <svg
                        className={`w-3 h-3 -mt-1 ${sortField === field && sortDirection === 'desc' ? 'text-blue-500' : 'text-gray-300'}`}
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
                <p className="text-gray-600 dark:text-gray-300">Please log in to view sites.</p>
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
                            <span>Site List</span>
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {isStatusDropdownOpen && (
                            <div className="absolute left-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                                <div className="py-1">
                                    <button
                                        onClick={() => handleStatusFilter('all')}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${filterStatus === 'all'
                                            ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                                            : 'text-gray-700 dark:text-gray-300'
                                            }`}
                                    >
                                        All
                                    </button>
                                    <button
                                        onClick={() => handleStatusFilter('active')}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${filterStatus === 'active'
                                            ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                                            : 'text-gray-700 dark:text-gray-300'
                                            }`}
                                    >
                                        Active
                                    </button>
                                    <button
                                        onClick={() => handleStatusFilter('inactive')}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${filterStatus === 'inactive'
                                            ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                                            : 'text-gray-700 dark:text-gray-300'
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
                        <span className="bg-white dark:bg-gray-600 text-xs px-1 rounded">+</span>
                    </button>
                    <button
                        onClick={() => openSideForm('create')}
                        className="px-3 py-1.5 bg-[#F7AC25] hover:bg-[#E8993F] text-white font-medium rounded-md flex items-center space-x-1 text-sm"
                    >
                        <span>New</span>
                        <span className="bg-white text-xs text-[#F7AC25] px-1 rounded">+</span>
                    </button>

                    <div className="relative main-menu">
                        <button
                            onClick={toggleMenu}
                            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010" />
                            </svg>
                        </button>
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
                                <SortableHeader field="project">Project</SortableHeader>
                                <SortableHeader field="circle">Circle</SortableHeader>
                                <SortableHeader field="site_id">Site ID</SortableHeader>
                                <SortableHeader field="name">Site Name</SortableHeader>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {isLoadingSites ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        Loading sites...
                                    </td>
                                </tr>
                            ) : siteError ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-red-500 dark:text-red-400">
                                        Error: {siteError}
                                    </td>
                                </tr>
                            ) : currentSites.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        No sites available.
                                    </td>
                                </tr>
                            ) : (
                                currentSites.map((site, index) => (
                                    <tr key={site.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {startIndex + index + 1}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {site.project?.name || '-'}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {site.circle?.code || '-'}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {site.site_id}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {site.name}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                                            <div className="relative action-menu">
                                                <button
                                                    onClick={() => toggleActionMenu(site.id)}
                                                    className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                                    disabled={isProcessing}
                                                >
                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                                    </svg>
                                                </button>

                                                {actionMenuOpen === site.id && (
                                                    <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                                                        <div className="py-1 flex flex-col">
                                                            <button
                                                                onClick={() => handleSiteAction('View', site.id)}
                                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                                disabled={isProcessing}
                                                            >
                                                                View
                                                            </button>
                                                            <button
                                                                onClick={() => handleSiteAction('Edit', site.id)}
                                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                                disabled={isProcessing}
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleSiteAction('Delete', site.id)}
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

                {sortedSites.length > 0 && (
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
                                    Showing results <span className="font-medium">{startIndex + 1} - {endIndex}</span> of{' '}
                                    <span className="font-medium">{totalEntries}</span> Entries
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

            <div className={`fixed inset-0 z-50 transition-all duration-300 ${isSideFormOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
                <div
                    className={`fixed inset-0 bg-black transition-opacity duration-300 ${isSideFormOpen ? 'bg-opacity-50' : 'bg-opacity-0'}`}
                    onClick={closeSideForm}
                ></div>

                <div className={`fixed right-0 top-14 bottom-auto h-auto w-[580px] bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out ${isSideFormOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}>
                    <div className="flex flex-col h-full max-h-[90vh]">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{getFormTitle()}</h2>
                            <button
                                onClick={closeSideForm}
                                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="flex-1 px-6 py-4 overflow-y-auto">
                            {formMode === 'view' ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Project
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedSite?.project?.name || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Circle
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedSite?.circle?.code || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Site ID
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedSite?.site_id || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Site Name
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedSite?.name || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Site Address
                                        </label>
                                        <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {selectedSite?.address || '-'}
                                        </div>
                                    </div>

                                    {selectedSite?.latitude && selectedSite?.longitude && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                                Location
                                            </label>
                                            <div className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                                Lat: {selectedSite.latitude}, Lng: {selectedSite.longitude}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <form
                                    id="siteForm"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const formData = new FormData(e.currentTarget);

                                        if (formMode === 'create') {
                                            handleCreateSite({
                                                project: formData.get('project') as string,
                                                circle: formData.get('circle') as string,
                                                site_id: formData.get('site_id') as string,
                                                site_name: formData.get('site_name') as string,
                                                site_address: formData.get('site_address') as string,
                                            });
                                        } else if (formMode === 'edit') {
                                            const selectedProject = projects.find(p => p.name === formData.get('project'));
                                            const selectedCircle = filteredCircles.find(c => c.code === formData.get('circle'));

                                            handleUpdateSite({
                                                project: selectedProject ? { id: selectedProject.id, name: selectedProject.name } : undefined,
                                                circle: selectedCircle ? { id: selectedCircle.id, code: selectedCircle.code, name: selectedCircle.name } : undefined,
                                                site_id: formData.get('site_id') as string,
                                                name: formData.get('site_name') as string,
                                                address: formData.get('site_address') as string,
                                                is_active: formData.get('is_active') === '1' ? 1 : 0,
                                            });
                                        }
                                    }}
                                    className="h-full flex flex-col"
                                >
                                    <div className="space-y-4 flex-1">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Project <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                name="project"
                                                defaultValue={selectedSite?.project?.name || ''}
                                                onChange={(e) => handleProjectChange(e.target.value)}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                                required
                                            >
                                                <option value="">Select Project</option>
                                                {projects.map((project) => (
                                                    <option key={project.id} value={project.name}>
                                                        {project.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Circle <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                name="circle"
                                                key={`circle-${selectedProjectId || 'none'}`}
                                                defaultValue={selectedSite?.circle?.code || ''}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                                required
                                                disabled={!selectedProjectId || isLoadingCircles}
                                            >
                                                <option value="">
                                                    {!selectedProjectId
                                                        ? 'Select Project First'
                                                        : isLoadingCircles
                                                            ? 'Loading Circles...'
                                                            : filteredCircles.length === 0
                                                                ? 'No circles available'
                                                                : 'Select Circle'
                                                    }
                                                </option>
                                                {filteredCircles.map((circle) => (
                                                    <option key={circle.id} value={circle.code}>
                                                        {circle.code} - {circle.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {selectedProjectId && !isLoadingCircles && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {filteredCircles.length === 0
                                                        ? 'No circles found for this project'
                                                        : `${filteredCircles.length} circle${filteredCircles.length !== 1 ? 's' : ''} available`
                                                    }
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Site ID <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="site_id"
                                                placeholder="Enter Site ID"
                                                defaultValue={selectedSite?.site_id || ''}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 text-sm"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Site Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="site_name"
                                                placeholder="Enter Site Name"
                                                defaultValue={selectedSite?.name || ''}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 text-sm"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Site Address <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                name="site_address"
                                                placeholder="Enter Site Address"
                                                defaultValue={selectedSite?.address || ''}
                                                rows={3}
                                                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 text-sm"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Lat Long
                                            </label>
                                            <div className="border border-gray-300 dark:border-gray-600 rounded-md p-4">
                                                {/* Manual Latitude and Longitude Input Fields */}
                                                <div className="mb-4 grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                                            Latitude
                                                        </label>
                                                        <input
                                                            type="number"
                                                            step="any"
                                                            placeholder="Enter Latitude"
                                                            value={manualLatitude}
                                                            onChange={(e) => handleManualLatitudeChange(e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                                            Longitude
                                                        </label>
                                                        <input
                                                            type="number"
                                                            step="any"
                                                            placeholder="Enter Longitude"
                                                            value={manualLongitude}
                                                            onChange={(e) => handleManualLongitudeChange(e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 text-sm"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="mb-2 flex items-center space-x-2">
                                                    <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                                    </svg>
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">Or Select Location on Map</span>
                                                </div>

                                                <div
                                                    className="w-full h-48 bg-gray-100 dark:bg-gray-700 rounded-md border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600"
                                                    onClick={() => {
                                                        const mockLat = 28.4595 + (Math.random() - 0.5) * 0.1;
                                                        const mockLng = 77.0266 + (Math.random() - 0.5) * 0.1;
                                                        handleMapClick(mockLat, mockLng);
                                                    }}
                                                >
                                                    <div className="text-center">
                                                        <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                                        </svg>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                                            {selectedLocation
                                                                ? `Lat: ${selectedLocation.lat.toFixed(6)}, Lng: ${selectedLocation.lng.toFixed(6)}`
                                                                : 'Click to select location on map'
                                                            }
                                                        </p>
                                                    </div>
                                                </div>

                                                {selectedLocation && (
                                                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                                                        Selected coordinates: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {formMode === 'edit' && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                    Status
                                                </label>
                                                <select
                                                    name="is_active"
                                                    defaultValue={selectedSite?.is_active?.toString() || '1'}
                                                    className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                                >
                                                    <option value="1">Active</option>
                                                    <option value="0">Inactive</option>
                                                </select>
                                            </div>
                                        )}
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
                                {formMode === 'view' ? 'CLOSE' : 'CANCEL'}
                            </button>
                            {formMode !== 'view' && (
                                <button
                                    type="submit"
                                    form="siteForm"
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    disabled={isProcessing}
                                >
                                    {isProcessing
                                        ? (formMode === 'create' ? 'Creating...' : 'Updating...')
                                        : (formMode === 'create' ? 'SUBMIT' : 'UPDATE')
                                    }
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {deleteConfirmOpen && selectedSite && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Confirm Delete</h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            Are you sure you want to delete site "{selectedSite.name}"? This action cannot be undone.
                        </p>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => handleDeleteSite(selectedSite.id)}
                                disabled={isProcessing}
                                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md disabled:opacity-50"
                            >
                                {isProcessing ? 'Deleting...' : 'Delete'}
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
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Create New</h2>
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
                                    openSideForm('create');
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
        </div>
    );
};

export default SiteList;