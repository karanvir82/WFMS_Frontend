"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface Client {
    id: number;
    company_name: string;
    display_name: string;
    gst_number: string;
    state: string;
    address: string;
    alternate_address: string | null;
    is_active: number;
    added_by: {
        id: number;
        name: string;
    };
    created_at: string;
}

type SortField = 'id' | 'company_name' | 'display_name' | 'gst_number' | 'state';
type SortDirection = 'asc' | 'desc';
type FilterStatus = 'all' | 'active' | 'inactive';
type FormMode = 'create' | 'view' | 'edit';

// Base URL
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://69.62.85.16:8000';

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
            <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md border ${isError ? 'border-red-500' : 'border-green-500'}`}>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    {isError ? 'Error' : 'Success'}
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

// New LoadingOverlay component for form preparation
const LoadingOverlay: React.FC = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg flex items-center space-x-2">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <span className="text-gray-600 dark:text-gray-300">Loading client details...</span>
        </div>
    </div>
);

const ClientList: React.FC = () => {
    const { data: session, status: sessionStatus } = useSession();
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSideFormOpen, setIsSideFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<FormMode>('create');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [actionMenuOpen, setActionMenuOpen] = useState<number | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [clients, setClients] = useState<Client[]>([]);
    const [filteredClients, setFilteredClients] = useState<Client[]>([]);
    const [sortedClients, setSortedClients] = useState<Client[]>([]);
    const [isLoadingClients, setIsLoadingClients] = useState(false);
    const [clientError, setClientError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalEntries, setTotalEntries] = useState(0);
    const [sortField, setSortField] = useState<SortField>('id');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
    const [alertModal, setAlertModal] = useState<{
        isOpen: boolean;
        message: string;
        isError: boolean;
    }>({ isOpen: false, message: '', isError: false });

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
            if (!session?.refreshToken) throw new Error("We couldn’t verify your session. ");
            const response = await fetch(`${BASE_URL}/refresh-token`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: session.refreshToken }),
            });

            if (!response.ok) throw new Error("We couldn’t verify your session.");
            const data = await response.json();
            return data.access_token;
        } catch (error) {
            console.error("We couldn’t verify your session. ", error);
            setClientError("Session expired. Please log in again.");
            setTimeout(() => router.push("/"), 2000);
            return null;
        }
    };

    const apiCall = async (endpoint: string, options: RequestInit = {}) => {
        try {
            const token = session?.accessToken;
            if (!token) throw new Error("We couldn’t verify your session. Please log in again.");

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
                throw new Error('We’re having trouble loading client data. Please try again later.');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    };

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);
    };

    const openSideForm = (mode: FormMode, client?: Client) => {
        if (sessionStatus !== "authenticated") {
            setClientError("Please log in to perform this action.");
            return;
        }
        setFormMode(mode);
        setSelectedClient(client || null);
        setIsSideFormOpen(true);
    };

    const closeSideForm = () => {
        setIsSideFormOpen(false);
        setSelectedClient(null);
        setFormMode('create');
        const form = document.getElementById('clientForm') as HTMLFormElement;
        if (form) form.reset();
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

    const sortClients = (clientsToSort: Client[]) => {
        return [...clientsToSort].sort((a, b) => {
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
        console.log('Import clicked');
        setIsMenuOpen(false);
    };

    const toggleActionMenu = (clientId: number) => {
        setActionMenuOpen(actionMenuOpen === clientId ? null : clientId);
    };

    const filterClients = (clientsToFilter: Client[]) => {
        if (filterStatus === 'all') {
            return clientsToFilter;
        } else if (filterStatus === 'active') {
            return clientsToFilter.filter(client => client.is_active === 1);
        } else {
            return clientsToFilter.filter(client => client.is_active === 0);
        }
    };

    const handleExport = () => {
        console.log('Export clicked');
        setIsMenuOpen(false);
    };

    const handleCreateClient = async (formData: {
        company_name: string;
        display_name: string;
        gst_number: string;
        state: string;
        address: string;
        alternate_address?: string;
    }) => {
        if (sessionStatus !== "authenticated") {
            setClientError("Please log in to create a client.");
            return;
        }
        setIsProcessing(true);

        try {
            const response = await apiCall('/client/create', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            if (response.success && response.code === 201) {
                const newClient = response.data;
                const updatedClients = [newClient, ...clients];
                setClients(updatedClients);
                setFilteredClients(filterClients(updatedClients));
                closeSideForm();
                setAlertModal({
                    isOpen: true,
                    message: "Client created successfully",
                    isError: false
                });
                const form = document.getElementById('clientForm') as HTMLFormElement;
                if (form) form.reset();
            } else {
                throw new Error(response.message || 'Failed to create client');
            }
        } catch (error) {
            setAlertModal({
                isOpen: true,
                message: error instanceof Error ? error.message : 'Failed to create client',
                isError: true
            });
            console.error("Create client error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleClientAction = async (action: string, clientId: number) => {
        if (sessionStatus !== "authenticated") {
            setClientError("Please log in to perform this action.");
            return;
        }
        setActionMenuOpen(null);

        if (action === 'View') {
            await handleViewClient(clientId);
        } else if (action === 'Edit') {
            await handleEditClient(clientId);
        } else if (action === 'Delete') {
            setSelectedClient(clients.find(c => c.id === clientId) || null);
            setDeleteConfirmOpen(true);
        }
    };

    const handleViewClient = async (clientId: number) => {
        setIsProcessing(true);
        try {
            const response = await apiCall(`/client/${clientId}`);

            if (response.success && response.code === 200) {
                openSideForm('view', response.data);
            } else {
                throw new Error(response.message || "Unable to load client details. Please try again later."

);
            }
        } catch (error) {
            setAlertModal({
                isOpen: true,
                message: error instanceof Error ? error.message : 'No clients found. Please check your connection or try again later.',
                isError: true
            });
            console.error("View client error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleEditClient = async (clientId: number) => {
        setIsProcessing(true);
        try {
            const response = await apiCall(`/client/${clientId}`);

            if (response.success && response.code === 200) {
                openSideForm('edit', response.data);
            } else {
                throw new Error(response.message || "Unable to load client details. Please try again later.");
            }
        } catch (error) {
            setAlertModal({
                isOpen: true,
                message: error instanceof Error ? error.message : "Unable to load client details. Please try again later.",
                isError: true
            });
            console.error("Edit client error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDeleteClient = async (clientId: number) => {
        if (sessionStatus !== "authenticated") {
            setClientError("Please log in to delete a client.");
            return;
        }
        setIsProcessing(true);

        try {
            const response = await apiCall(`/client/${clientId}`, {
                method: 'DELETE'
            });

            if (response.success && response.code === 200) {
                const updatedClients = clients.filter(client => client.id !== clientId);
                setClients(updatedClients);
                setFilteredClients(filterClients(updatedClients));
                setDeleteConfirmOpen(false);
                setSelectedClient(null);
                setAlertModal({
                    isOpen: true,
                    message: "Client deleted successfully",
                    isError: false
                });
            } else {
                throw new Error('Failed to delete client');
            }
        } catch (error) {
            setAlertModal({
                isOpen: true,
                message: error instanceof Error ? error.message : 'Failed to delete client',
                isError: true
            });
            console.error("Delete client error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleUpdateClient = async (updatedData: Partial<Client>) => {
        console.log("Updating client with data:", updatedData);
        if (!selectedClient || sessionStatus !== "authenticated") return;

        setIsProcessing(true);

        try {
            const response = await apiCall(`/client/${selectedClient.id}`, {
                method: 'PUT',
                body: JSON.stringify(updatedData)
            });

            if (response.success && response.code === 200) {
                const updatedClients = clients.map(client =>
                    client.id === selectedClient.id ? { ...client, ...response.data } : client
                );
                setClients(updatedClients);
                setFilteredClients(filterClients(updatedClients));
                closeSideForm();
                setAlertModal({
                    isOpen: true,
                    message: "Client updated successfully",
                    isError: false
                });
            } else {
                throw new Error('Failed to update client');
            }
        } catch (error) {
            setAlertModal({
                isOpen: true,
                message: error instanceof Error ? error.message : 'Failed to update client',
                isError: true
            });
            console.error("Update client error:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const getFormTitle = () => {
        switch (formMode) {
            case 'create': return 'Create Customer';
            case 'view': return 'View Customer';
            case 'edit': return 'Edit Customer';
            default: return 'Customer';
        }
    };

    // Fetch clients from API
    const fetchClients = async () => {
        if (sessionStatus !== "authenticated") {
            setClientError("Your session has expired or you are not logged in. Please sign in to access client information.");
            return;
        }
        setIsLoadingClients(true);
        setClientError(null);

        try {
            const response = await apiCall('/client/all');

            if (response.success && response.code === 200) {
                const clientData = response.data.clients;
                setClients(clientData);
                setFilteredClients(clientData);
                setSortedClients(clientData);
                setTotalEntries(clientData.length);
            } else {
                throw new Error(response.message || 'No clients found. Please check your connection or try again later.');
            }
        } catch (err) {
            setClientError(err instanceof Error ? err.message : "We’re having trouble loading client data. Please try again later.");
            const mockData: Client[] = [
                {
                    id: 80560131,
                    company_name: "apple",
                    display_name: "IT Apple",
                    gst_number: "22AAAAA0000A1I5",
                    state: "PB",
                    address: "Momopur",
                    alternate_address: "Tibitian Momo Pur",
                    is_active: 1,
                    added_by: { id: 95034689, name: "admin" },
                    created_at: "2025-07-03T10:05:05.757840"
                },
                {
                    id: 62197799,
                    company_name: "Simar companies",
                    display_name: "Simar 123444",
                    gst_number: "22AAAAA0000A1Z5",
                    state: "PB",
                    address: "Momopur",
                    alternate_address: "Tibitian Momo Pur",
                    is_active: 1,
                    added_by: { id: 95034689, name: "admin" },
                    created_at: "2025-07-02T07:27:27.510045"
                },
                {
                    id: 14985744,
                    company_name: "Microsoft Softwares. Inc",
                    display_name: "MS-US Inc",
                    gst_number: "07ABCDE1234F2Z1",
                    state: "Delhi",
                    address: "35 Sector, Chandigarh",
                    alternate_address: null,
                    is_active: 0,
                    added_by: { id: 95034689, name: "admin" },
                    created_at: "2025-07-01T11:39:20.173900"
                },
                {
                    id: 71434320,
                    company_name: "Google Alphabets",
                    display_name: "Google",
                    gst_number: "07ABCDE1234F2Z5",
                    state: "Punjab",
                    address: "Sector 70, Punjab",
                    alternate_address: "35 Sector, Chandigarh",
                    is_active: 1,
                    added_by: { id: 95034689, name: "admin" },
                    created_at: "2025-07-01T11:36:03.865898"
                },
                {
                    id: 14629883,
                    company_name: "Truffle cakes",
                    display_name: "Hardware",
                    gst_number: "22AAAAA0000A1Z5",
                    state: "PB",
                    address: "Pakode Wali Gali",
                    alternate_address: null,
                    is_active: 1,
                    added_by: { id: 95034689, name: "admin" },
                    created_at: "2025-06-25T18:36:14.090060"
                }
            ];
            setClients(mockData);
            setFilteredClients(mockData);
            setSortedClients(mockData);
            setTotalEntries(mockData.length);
        } finally {
            setIsLoadingClients(false);
        }
    };

    useEffect(() => {
        if (sessionStatus === "authenticated") {
            fetchClients();
        } else if (sessionStatus === "unauthenticated") {
            setClientError("Please log in to view clients.");
        }
    }, [sessionStatus]);

    useEffect(() => {
        const filtered = filterClients(clients);
        setFilteredClients(filtered);
        setTotalEntries(filtered.length);
        setCurrentPage(1);
    }, [clients, filterStatus]);

    useEffect(() => {
        setSortedClients(sortClients(filteredClients));
    }, [filteredClients, sortField, sortDirection]);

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
    const endIndex = Math.min(startIndex + itemsPerPage, sortedClients.length);
    const currentClients = sortedClients.slice(startIndex, endIndex);
    const totalPages = Math.ceil(sortedClients.length / itemsPerPage);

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
                <p className="text-gray-600 dark:text-gray-300">Please log in to view clients.</p>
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
                            <span>Client List</span>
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
                <div className="flex items-center space-x-2">
                    {/* <button className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-sm gap-1">
                        <span>Add Filter</span>
                        <span className="bg-white dark:bg-gray-600 text-xs px-1 rounded">+</span>
                    </button> */}
                    <button
                        onClick={() => openSideForm('create')}
                        className="px-4 py-1.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] text-white font-medium rounded-md flex items-center text-sm"
                    >
                        <span>New</span>
                        <span className="bg-white text-xs text-[#F7AC25] px-1 rounded">+</span>
                    </button>

                    {/* <div className="relative main-menu">
                        <button
                            onClick={toggleMenu}
                            className="px-2 py-1.5 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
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
                    </div> */}
                </div>
            </div>

            <div className="table-container bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
                <div className="overflow-x-auto overflow-visible">
                    <table className="w-full">
                        <thead className="bg-[#F4F8FB] dark:bg-gray-700">
                            <tr>
                                <SortableHeader field="id">Sr. No.</SortableHeader>
                                <SortableHeader field="company_name">Company Name</SortableHeader>
                                <SortableHeader field="display_name">Display Name</SortableHeader>
                                <SortableHeader field="gst_number">GST Number</SortableHeader>
                                <SortableHeader field="state">Place of Supply</SortableHeader>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {isLoadingClients ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        Loading clients...
                                    </td>
                                </tr>
                            ) : clientError ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-red-500 dark:text-red-400">
                                        Error: {clientError}
                                    </td>
                                </tr>
                            ) : currentClients.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        No clients found. Please refresh or try again later.
                                    </td>
                                </tr>
                            ) : (
                                currentClients.map((client, index) => (
                                    <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {startIndex + index + 1}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {client.company_name}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {client.display_name}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {client.gst_number}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                            {client.state}
                                        </td>
                                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                                            <div className="relative action-menu">
                                                <button
                                                    onClick={() => toggleActionMenu(client.id)}
                                                    className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 relative"
                                                    disabled={isProcessing}
                                                >
                                                    {isProcessing && actionMenuOpen === client.id ? (
                                                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-blue-500"></div>
                                                    ) : (
                                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                                        </svg>
                                                    )}
                                                </button>

                                                {actionMenuOpen === client.id && (
                                                    <div
                                                        className="absolute right-0 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50"
                                                        style={{
                                                            top: index >= currentClients.length - 2 ? 'auto' : '100%',
                                                            bottom: index >= currentClients.length - 2 ? '100%' : 'auto',
                                                        }}
                                                    >
                                                        <div className="py-1 flex flex-col">
                                                            <button
                                                                onClick={() => handleClientAction('View', client.id)}
                                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                                disabled={isProcessing}
                                                            >
                                                                View
                                                            </button>
                                                            <button
                                                                onClick={() => handleClientAction('Edit', client.id)}
                                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                                disabled={isProcessing}
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleClientAction('Delete', client.id)}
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

                {sortedClients.length > 0 && (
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

            {/* Loading Overlay for Form Preparation */}
            {isProcessing && !isSideFormOpen && <LoadingOverlay />}

            <div className={`fixed inset-0 z-50 transition-all duration-300 ${isSideFormOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
                <div
                    className={`fixed inset-0 bg-black transition-opacity duration-300 ${isSideFormOpen ? 'bg-opacity-50' : 'bg-opacity-0'}`}
                    onClick={closeSideForm}
                ></div>

                <div className={`fixed right-0 top-14 bottom-auto w-[460px] h-[calc(100vh-3.5rem)] bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out ${isSideFormOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex flex-col h-full">
                        <div className="flex items-center justify-between px-3 py-1 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                            <h2 className="text-lg font-semibold text-[#1763D0] dark:text-[#1753d0]">{getFormTitle()}</h2>
                            <button
                                onClick={closeSideForm}
                                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="flex-1 px-3 py-1 overflow-y-auto">
                            {isProcessing && (formMode === 'view' || formMode === 'edit') ? (
                                <div className="flex justify-center items-center h-full">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                                    <span className="ml-2 text-gray-600 dark:text-gray-400">Loading client details...</span>
                                </div>
                            ) : formMode === 'view' ? (
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            Company Name
                                        </label>
                                        <div className="w-full px-2 py-1 border text-black border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 dark:text-gray-100 text-xs">
                                            {selectedClient?.company_name || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            Display Name
                                        </label>
                                        <div className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black dark:text-gray-100 text-xs">
                                            {selectedClient?.display_name || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            GST Number(GST Treatment)
                                        </label>
                                        <div className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black dark:text-gray-100 text-xs">
                                            {selectedClient?.gst_number || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            Place of supply(State)
                                        </label>
                                        <div className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black dark:text-gray-100 text-xs">
                                            {selectedClient?.state || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            Address1
                                        </label>
                                        <div className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black text-[12px] dark:text-gray-100 min-h-[80px]">
                                            {selectedClient?.address || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mt-[-4px] block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            Alternate Address
                                        </label>
                                        <div className="w-full px-2 pb-1 border border-gray-300 dark:border-gray-600 rounded-sm bg-gray-50 dark:bg-gray-700 text-black text-[12px] dark:text-gray-100 min-h-[60px]">
                                            {selectedClient?.alternate_address || '-'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-normal text-gray-600 dark:text-gray-400 mb-0.5">
                                            Status
                                        </label>
                                        <div className="w-full py-1">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-thin ${selectedClient?.is_active === 1
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                }`}>
                                                {selectedClient?.is_active === 1 ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <form
                                    id="clientForm"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const formData = new FormData(e.currentTarget);

                                        if (formMode === 'create') {
                                            handleCreateClient({
                                                company_name: formData.get('company_name') as string,
                                                display_name: formData.get('display_name') as string,
                                                gst_number: formData.get('gst_number') as string,
                                                state: formData.get('state') as string,
                                                address: formData.get('address') as string,
                                                alternate_address: formData.get('alternate_address') as string || undefined,
                                            });
                                        } else if (formMode === 'edit') {
                                            handleUpdateClient({
                                                company_name: formData.get('company_name') as string,
                                                display_name: formData.get('display_name') as string,
                                                gst_number: formData.get('gst_number') as string,
                                                state: formData.get('state') as string,
                                                address: formData.get('address') as string,
                                                alternate_address: formData.get('alternate_address') as string || undefined,
                                                is_active: formData.get('is_active') == '1' ? 1 : 0,
                                            });
                                        }
                                    }}
                                    className="h-full flex flex-col"
                                >
                                    <div className="space-y-3 flex-1">
                                        <div>
                                            <label className="block text-sm font-normal text-gray-900 dark:text-gray-100 mb-0.5">
                                                Company Name
                                            </label>
                                            <input
                                                type="text"
                                                name="company_name"
                                                placeholder="Enter Company Name"
                                                defaultValue={selectedClient?.company_name || ''}
                                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Display Name
                                            </label>
                                            <input
                                                type="text"
                                                name="display_name"
                                                placeholder="Enter Display Name"
                                                defaultValue={selectedClient?.display_name || ''}
                                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                GST Number(GST Treatment)
                                            </label>
                                            <input
                                                type="text"
                                                name="gst_number"
                                                placeholder="Enter GST Number"
                                                defaultValue={selectedClient?.gst_number || ''}
                                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                                Place of supply(State)
                                            </label>
                                            <input
                                                type="text"
                                                name="state"
                                                placeholder="Place of supply"
                                                defaultValue={selectedClient?.state || ''}
                                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-normal text-gray-900 dark:text-gray-100 mb-0.5">
                                                Address1
                                            </label>
                                            <textarea
                                                name="address"
                                                placeholder="Address1"
                                                rows={2}
                                                defaultValue={selectedClient?.address || ''}
                                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-[12px]"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-normal text-gray-900 dark:text-gray-100 mb-0.5">
                                                Alternate Address (Optional)
                                            </label>
                                            <textarea
                                                name="alternate_address"
                                                placeholder="Alternate Address"
                                                rows={2}
                                                defaultValue={selectedClient?.alternate_address || ''}
                                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-[12px]"
                                            />
                                        </div>

                                        {formMode === 'edit' && (
                                            <div>
                                                <label className="block text-sm font-normal text-gray-900 dark:text-gray-100 mb-0.5">
                                                    Status
                                                </label>
                                                <select
                                                    name="is_active"
                                                    defaultValue={selectedClient?.is_active?.toString() || '1'}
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

                        <div className="flex justify-end space-x-3 px-1 py-2 border-t border-gray-200 dark:border-gray-700 bg-[#f3f3f3] dark:bg-gray-800">
                            {formMode !== 'view' && (
                                <button
                                    type="submit"
                                    form="clientForm"
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    disabled={isProcessing}
                                >
                                    {isProcessing
                                        ? (formMode === 'create' ? 'Creating...' : 'Updating...')
                                        : (formMode === 'create' ? 'SUBMIT' : 'UPDATE')
                                    }
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={closeSideForm}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                                disabled={isProcessing}
                            >
                                {formMode === "view" ? "close" : "cancel"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {deleteConfirmOpen && selectedClient && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Confirm Delete</h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            Are you sure you want to delete client "{selectedClient.company_name}"? This action cannot be undone.
                        </p>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => handleDeleteClient(selectedClient.id)}
                                disabled={isProcessing}
                                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md disabled:opacity-50"
                            >
                                {isProcessing ? 'Deleting...' : 'Delete'}
                            </button>
                            <button
                                onClick={() => {
                                    setDeleteConfirmOpen(false);
                                    setSelectedClient(null);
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
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    openSideForm('create');
                                }}
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md text-center"
                            >
                                Create Client
                            </button>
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
                onClose={() => setAlertModal({ isOpen: false, message: '', isError: false })}
            />
        </div>
    );
};

export default ClientList;