'use client';
import React, { useState, useEffect } from "react";
import Link from "next/link";

interface Project {
    id: number;
    clientName: string;
    projectCode: string;
    circle: string;
    type: string;
    activity: string;
}

interface Circle {
    id: number;
    code: string;
    name: string;
}

type SortField = 'id' | 'clientName' | 'projectCode' | 'circle' | 'type' | 'activity';
type SortDirection = 'asc' | 'desc';

const ProjectList: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [circles, setCircles] = useState<Circle[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [sortedProjects, setSortedProjects] = useState<Project[]>([]);
    const [isLoadingCircles, setIsLoadingCircles] = useState(false);
    const [isLoadingProjects, setIsLoadingProjects] = useState(false);
    const [circleError, setCircleError] = useState<string | null>(null);
    const [projectError, setProjectError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalEntries, setTotalEntries] = useState(0);
    const [selectedCircle, setSelectedCircle] = useState<string>("");
    const [sortField, setSortField] = useState<SortField>('id');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

    const itemsPerPage = 8;

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const handleSort = (field: SortField) => {
        const newDirection: SortDirection =
            sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(newDirection);
    };

    const sortProjects = (projectsToSort: Project[]) => {
        return [...projectsToSort].sort((a, b) => {
            let aValue: string | number = a[sortField];
            let bValue: string | number = b[sortField];

            if (sortField === 'id') {
                aValue = Number(aValue);
                bValue = Number(bValue);
            } else {
                aValue = String(aValue).toLowerCase();
                bValue = String(bValue).toLowerCase();
            }

            if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const handleImport = () => {
        // Add your import logic here
        console.log('Import clicked');
        setIsMenuOpen(false);
    };

    const handleExport = () => {
        // Add your export logic here
        console.log('Export clicked');
        setIsMenuOpen(false);
    };

    // Fetch Circles
    useEffect(() => {
        const fetchCircles = async () => {
            setIsLoadingCircles(true);
            setCircleError(null);

            const token = localStorage.getItem("access_token");

            try {
                const response = await fetch("http://69.62.85.16:8000/circle/all", {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token && { Authorization: `Bearer ${token}` }),
                    },
                });

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error("Unauthorized: Please log in again");
                    }
                    throw new Error("Failed to fetch circles");
                }

                const result = await response.json();
                if (result.success && result.code === 200) {
                    const activeCircles = result.data.circles
                        .filter((circle: any) => circle.is_active === 1)
                        .map((circle: any) => ({
                            id: circle.id,
                            code: circle.code,
                            name: circle.name,
                        }));
                    setCircles(activeCircles);
                } else {
                    throw new Error(result.message || "Failed to fetch circles");
                }
            } catch (err) {
                setCircleError(err instanceof Error ? err.message : "Circle API is not responding");
            } finally {
                setIsLoadingCircles(false);
            }
        };

        fetchCircles();
    }, []);

    // Fetch Projects
    useEffect(() => {
        const fetchProjects = async () => {
            setIsLoadingProjects(true);
            setProjectError(null);

            const token = localStorage.getItem("access_token");

            try {
                // Replace with your actual projects API endpoint
                const response = await fetch("http://69.62.85.16:8000/projects/all", {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token && { Authorization: `Bearer ${token}` }),
                    },
                });

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error("Unauthorized: Please log in again");
                    }
                    throw new Error("Failed to fetch projects");
                }

                const result = await response.json();
                if (result.success && result.code === 200) {
                    // Map your actual API response structure here
                    const projectData = result.data.projects.map((project: any, index: number) => ({
                        id: project.id || index + 1,
                        clientName: project.client_name || "N/A",
                        projectCode: project.project_code || "N/A",
                        circle: project.circle || "N/A",
                        type: project.type || "N/A",
                        activity: project.activity || "N/A",
                    }));
                    setProjects(projectData);
                    setSortedProjects(projectData);
                    setTotalEntries(projectData.length);
                } else {
                    throw new Error(result.message || "Failed to fetch projects");
                }
            } catch (err) {
                setProjectError(err instanceof Error ? err.message : "Projects API is not responding");
                // Mock data for demonstration when API fails
                const mockData: Project[] = [
                    { id: 1, clientName: "Motipura", projectCode: "NOKIA-HR-JIO-RF", circle: "HR, PB", type: "I-HR-SIWA-ENB-9010", activity: "Act-1" },
                    { id: 2, clientName: "BEVERLY ROYAL", projectCode: "NOKIA-MH-RJIO-GPON", circle: "HR, HP", type: "I-MUM-MUMB-FSA-0958", activity: "Act-1" },
                    { id: 3, clientName: "Bohba Nagar Kinnour", projectCode: "ERIC-HP-AIR-5G", circle: "MH, HR", type: "I-HP-NCHR-ENB-9016", activity: "Act-1" },
                    { id: 4, clientName: "Kalpataru Residency B", projectCode: "NOKIA-MH-RJIO-GPON", circle: "HR", type: "I-MU-MUMB-FSA-0404", activity: "Act-1" },
                    { id: 5, clientName: "Mahalaxmi Ind Estate", projectCode: "NOKIA-MH-RJIO-GPON", circle: "HR", type: "I-MU-MUMB-ENB-2938", activity: "Act-1" },
                    { id: 6, clientName: "Sathiala", projectCode: "RJIO-PB-JIO-MDS", circle: "PB, HR, HP,CH", type: "I-PB-SATH-ENB-9001", activity: "Act-2" },
                    { id: 7, clientName: "Ribba", projectCode: "RJIO-HP-JIO-UBR", circle: "HR", type: "I-HP-MONG-ENB-6001", activity: "Act-2" },
                    { id: 8, clientName: "Peo", projectCode: "RJIO-HP-JIO-SECTOR", circle: "HR", type: "I-HP-KAPA-ENB-9016", activity: "Act-2" },
                ];
                setProjects(mockData);
                setSortedProjects(mockData);
                setTotalEntries(mockData.length);
            } finally {
                setIsLoadingProjects(false);
            }
        };

        fetchProjects();
    }, []);

    // Update sorted projects when sorting changes
    useEffect(() => {
        setSortedProjects(sortProjects(projects));
    }, [projects, sortField, sortDirection]);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isMenuOpen && !(event.target as Element).closest('.relative')) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isMenuOpen]);

    // Pagination calculations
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

    return (
        <div className="container mx-auto  bg-white dark:bg-gray-900 min-h-screen">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2">
                    <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Project List</h1>
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
                <div className="flex space-x-2">
                    <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2">
                        <span>Add Filter</span>
                        <span className="bg-gray-200 dark:bg-gray-600 text-xs px-1 rounded">+</span>
                    </button>
                    <button
                        onClick={toggleModal}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-md flex items-center space-x-2"
                    >
                        <span>New</span>
                        <span className="bg-orange-600 text-xs px-1 rounded">+</span>
                    </button>

                    {/* 3-dot menu */}
                    <div className="relative">
                        <button
                            onClick={toggleMenu}
                            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                        </button>

                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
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

            {/* Filter Section */}
            {/* <div className="flex items-center space-x-4 mb-6">
                <div className="flex-1">
                    <label htmlFor="circle" className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">
                        Circle
                    </label>
                    <select
                        id="circle"
                        value={selectedCircle}
                        onChange={(e) => setSelectedCircle(e.target.value)}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        disabled={isLoadingCircles}
                    >
                        <option value="">All Circles</option>
                        {isLoadingCircles && <option>Loading circles...</option>}
                        {!isLoadingCircles && circleError && <option disabled>Error: {circleError}</option>}
                        {!isLoadingCircles &&
                            !circleError &&
                            circles.map((circle) => (
                                <option key={circle.id} value={circle.code}>
                                    {circle.name} ({circle.code})
                                </option>
                            ))}
                    </select>
                    {circleError && (
                        <p className="text-red-500 text-xs mt-1">Circle API Error: {circleError}</p>
                    )}
                </div>
            </div> */}

            {/* API Status Messages */}
            {projectError && (
                <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-md">
                    <p className="text-red-700 dark:text-red-300 text-sm">
                        <strong>Projects API Error:</strong> {projectError}
                        {projects.length > 0 && " (Showing sample data)"}
                    </p>
                </div>
            )}

            {/* Table Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <SortableHeader field="id">Sr. No.</SortableHeader>
                                <SortableHeader field="clientName">Client Name</SortableHeader>
                                <SortableHeader field="projectCode">Projects</SortableHeader>
                                <SortableHeader field="circle">Circle</SortableHeader>
                                <SortableHeader field="type">Type</SortableHeader>
                                <SortableHeader field="activity">Activity</SortableHeader>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {isLoadingProjects ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        Loading projects...
                                    </td>
                                </tr>
                            ) : currentProjects.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        No projects available. Check if the Projects API is working properly.
                                    </td>
                                </tr>
                            ) : (
                                currentProjects.map((project, index) => (
                                    <tr key={project.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {startIndex + index + 1}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.clientName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.projectCode}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.circle}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.type}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {project.activity}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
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
                                    Showing results <span className="font-medium">{startIndex + 1}-{endIndex}</span> of{' '}
                                    <span className="font-medium">{totalEntries}</span> Entries
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                    <button
                                        onClick={handlePreviousPage}
                                        disabled={currentPage === 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={handleNextPage}
                                        disabled={currentPage === totalPages}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for NEW Button */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Create New</h2>
                        <div className="space-y-4">
                            <Link
                                href="/admin/circle"
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
                            >
                                Create Circle
                            </Link>
                            <Link
                                href="/admin/project"
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
                            >
                                Create Project
                            </Link>
                            <Link
                                href="/admin/site/create"
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
                            >
                                Create Site ID
                            </Link>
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