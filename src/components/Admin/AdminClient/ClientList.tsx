"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
//import { Loader } from "lucide-react";
import Loader from "@/components/Loader/loader";
import { useClient } from "@/hooks/useClient";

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

type SortField =
  | "id"
  | "company_name"
  | "display_name"
  | "gst_number"
  | "state";
type SortDirection = "asc" | "desc";
type FilterStatus = "all" | "active" | "inactive";
type FormMode = "create" | "view" | "edit";

// Base URL
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";

// ShimmerTable component for table loading animation
const ShimmerTable = () => (
  <tr>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
    </td>
    <td className="px-6 py-2">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/4"></div>
    </td>
  </tr>
);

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
        className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md borde border-[#e3e3e3]`}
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

// New LoadingOverlay component for form preparation
const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;

const ClientList: React.FC = () => {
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
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [sortedClients, setSortedClients] = useState<Client[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isLoadingClients, setIsLoadingClients] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    message: string;
    isError: boolean;
  }>({ isOpen: false, message: "", isError: false });

  // Form states
  const [formCompanyName, setFormCompanyName] = useState("");
  const [formDisplayName, setFormDisplayName] = useState("");
  const [formGstNumber, setFormGstNumber] = useState("");
  const [formState, setFormState] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formAlternateAddress, setFormAlternateAddress] = useState("");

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
        throw new Error("We couldn’t verify your session. ");
      const response = await fetch(`${BASE_URL}/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      if (!token)
        throw new Error(
          "We couldn’t verify your session. Please log in again."
        );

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
        throw new Error(
          "We’re having trouble loading client data. Please try again later."
        );
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  const handleRowClick = (clientId: number) => {
    handleViewClient(clientId);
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

    if (mode === "create") {
      setFormCompanyName("");
      setFormDisplayName("");
      setFormGstNumber("");
      setFormState("");
      setFormAddress("");
      setFormAlternateAddress("");
    } else if (client) {
      setFormCompanyName(client.company_name || "");
      setFormDisplayName(client.display_name || "");
      setFormGstNumber(client.gst_number || "");
      setFormState(client.state || "");
      setFormAddress(client.address || "");
      setFormAlternateAddress(client.alternate_address || "");
    }
  };

  const closeSideForm = () => {
    setIsSideFormOpen(false);
    setSelectedClient(null);
    setFormMode("create");
    setFormCompanyName("");
    setFormDisplayName("");
    setFormGstNumber("");
    setFormState("");
    setFormAddress("");
    setFormAlternateAddress("");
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

  const sortClients = (clientsToSort: Client[]) => {
    if (!sortField) return clientsToSort; // No sorting if sortField is null
    return [...clientsToSort].sort((a, b) => {
      let aValue: string | number = a[sortField];
      let bValue: string | number = b[sortField];

      if (sortField === "id") {
        aValue = Number(aValue);
        bValue = Number(bValue);
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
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

  const toggleActionMenu = (clientId: number) => {
    setActionMenuOpen(actionMenuOpen === clientId ? null : clientId);
  };

  const filterClients = (clientsToFilter: Client[]) => {
    if (filterStatus === "all") {
      return clientsToFilter;
    } else if (filterStatus === "active") {
      return clientsToFilter.filter((client) => client.is_active === 1);
    } else {
      return clientsToFilter.filter((client) => client.is_active === 0);
    }
  };

  const handleExport = () => {
    console.log("Export clicked");
    setIsMenuOpen(false);
  };

  const handleCreateClient = async () => {
    if (sessionStatus !== "authenticated") {
      setClientError("Please log in to create a client.");
      return;
    }
    setIsProcessing(true);

    try {
      const formData = {
        company_name: formCompanyName,
        display_name: formDisplayName,
        gst_number: formGstNumber,
        state: formState,
        address: formAddress,
        alternate_address: formAlternateAddress || undefined,
      };

      const response = await apiCall("/client/create", {
        method: "POST",
        body: JSON.stringify(formData),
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
          isError: false,
        });
      } else {
        throw new Error("Failed to create client");
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Failed to create client",
        isError: true,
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

    if (action === "View") {
      await handleViewClient(clientId);
    } else if (action === "Edit") {
      await handleEditClient(clientId);
    } else if (action === "Delete") {
      setSelectedClient(clients.find((c) => c.id === clientId) || null);
      setDeleteConfirmOpen(true);
    }
  };

  const handleViewClient = async (clientId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/client/${clientId}`);

      if (response.success && response.code === 200) {
        openSideForm("view", response.data);
      } else {
        throw new Error(
          "Unable to load client details. Please try again later."
        );
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message:
          "No clients found. Please check your connection or try again later.",
        isError: true,
      });
      console.error("View client error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    }
  };

  const handleEditClient = async (clientId: number) => {
    setIsSideFormLoading(true);
    setIsProcessing(true);
    try {
      const response = await apiCall(`/client/${clientId}`);

      if (response.success && response.code === 200) {
        openSideForm("edit", response.data);
      } else {
        throw new Error(
          "Unable to load client details. Please try again later."
        );
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Unable to load client details. Please try again later.",
        isError: true,
      });
      console.error("Edit client error:", error);
    } finally {
      setIsProcessing(false);
      setIsSideFormLoading(false);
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
        method: "DELETE",
      });

      if (response.success && response.code === 200) {
        const updatedClients = clients.map((client) =>
          client.id === clientId ? { ...client, is_active: 0 } : client
        );
        setClients(updatedClients);
        setFilteredClients(filterClients(updatedClients));
        setDeleteConfirmOpen(false);
        setSelectedClient(null);
        setAlertModal({
          isOpen: true,
          message: "Client deleted successfully",
          isError: false,
        });
      } else {
        throw new Error("Failed to delete client");
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Failed to delete client",
        isError: true,
      });
      console.error("Delete client error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateClient = async () => {
    console.log("Updating client with data:", {
      company_name: formCompanyName,
      display_name: formDisplayName,
      gst_number: formGstNumber,
      state: formState,
      address: formAddress,
      alternate_address: formAlternateAddress,
    });
    if (!selectedClient || sessionStatus !== "authenticated") return;

    setIsProcessing(true);

    try {
      const updatedData = {
        company_name: formCompanyName,
        display_name: formDisplayName,
        gst_number: formGstNumber,
        state: formState,
        address: formAddress,
        alternate_address: formAlternateAddress || undefined,
      };

      const response = await apiCall(`/client/${selectedClient.id}`, {
        method: "PUT",
        body: JSON.stringify(updatedData),
      });

      if (response.success && response.code === 200) {
        const updatedClients = clients.map((client) =>
          client.id === selectedClient.id
            ? { ...client, ...response.data }
            : client
        );
        setClients(updatedClients);
        setFilteredClients(filterClients(updatedClients));
        closeSideForm();
        setAlertModal({
          isOpen: true,
          message: "Client updated successfully",
          isError: false,
        });
      } else {
        throw new Error("Failed to update client");
      }
    } catch (error) {
      setAlertModal({
        isOpen: true,
        message: "Failed to update client",
        isError: true,
      });
      console.error("Update client error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getFormTitle = () => {
    switch (formMode) {
      case "create":
        return "Create Customer";
      case "view":
        return "View Customer";
      case "edit":
        return "Edit Customer";
      default:
        return "Customer";
    }
  };

  const { data, isLoading, error, refetch } = useClient();

  // Fetch clients from API
  // const fetchClients = async () => {
  //   if (sessionStatus !== "authenticated") {
  //     setClientError(
  //       "Your session has expired or you are not logged in. Please sign in to access client information."
  //     );
  //     return;
  //   }
  //   setIsLoadingClients(true);
  //   setClientError(null);

  //   try {
  //     const response = await apiCall("/client/all");

  //     if (response.success && response.code === 200) {
  //       const clientData = response.data.clients;
  //       setClients(clientData);
  //       setFilteredClients(clientData); // Set raw data without filtering
  //       setSortedClients(clientData); // Set raw data without sorting
  //       setTotalEntries(clientData.length);
  //     } else {
  //       throw new Error(
  //         "No clients found. Please check your connection or try again later."
  //       );
  //     }
  //   } catch (err) {
  //     setClientError(
  //       "We’re having trouble loading client data. Please try again later."
  //     );
  //     const mockData: Client[] = [
  //       {
  //         id: 80560131,
  //         company_name: "apple",
  //         display_name: "IT Apple",
  //         gst_number: "22AAAAA0000A1I5",
  //         state: "PB",
  //         address: "Momopur",
  //         alternate_address: "Tibitian Momo Pur",
  //         is_active: 1,
  //         added_by: { id: 95034689, name: "admin" },
  //         created_at: "2025-07-03T10:05:05.757840",
  //       },
  //       {
  //         id: 62197799,
  //         company_name: "Simar companies",
  //         display_name: "Simar 123444",
  //         gst_number: "22AAAAA0000A1Z5",
  //         state: "PB",
  //         address: "Momopur",
  //         alternate_address: "Tibitian Momo Pur",
  //         is_active: 1,
  //         added_by: { id: 95034689, name: "admin" },
  //         created_at: "2025-07-02T07:27:27.510045",
  //       },
  //       {
  //         id: 14985744,
  //         company_name: "Microsoft Softwares. Inc",
  //         display_name: "MS-US Inc",
  //         gst_number: "07ABCDE1234F2Z1",
  //         state: "Delhi",
  //         address: "35 Sector, Chandigarh",
  //         alternate_address: null,
  //         is_active: 0,
  //         added_by: { id: 95034689, name: "admin" },
  //         created_at: "2025-07-01T11:39:20.173900",
  //       },
  //       {
  //         id: 71434320,
  //         company_name: "Google Alphabets",
  //         display_name: "Google",
  //         gst_number: "07ABCDE1234F2Z5",
  //         state: "Punjab",
  //         address: "Sector 70, Punjab",
  //         alternate_address: "35 Sector, Chandigarh",
  //         is_active: 1,
  //         added_by: { id: 95034689, name: "admin" },
  //         created_at: "2025-07-01T11:36:03.865898",
  //       },
  //       {
  //         id: 14629883,
  //         company_name: "Truffle cakes",
  //         display_name: "Hardware",
  //         gst_number: "22AAAAA0000A1Z5",
  //         state: "PB",
  //         address: "Pakode Wali Gali",
  //         alternate_address: null,
  //         is_active: 1,
  //         added_by: { id: 95034689, name: "admin" },
  //         created_at: "2025-06-25T18:36:14.090060",
  //       },
  //     ];
  //     setClients(mockData);
  //     setFilteredClients(mockData); // Set raw mock data
  //     setSortedClients(mockData); // Set raw mock data
  //     setTotalEntries(mockData.length);
  //   } finally {
  //     setIsLoadingClients(false);
  //   }
  // };

  useEffect(() => {
    if (data?.success && data.data) {
      const payload: any = data.data;
      const clientArray: Client[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.clients)
          ? payload.clients
          : [];

      const total = Array.isArray(payload)
        ? payload.length
        : typeof payload?.total_records === "number"
          ? payload.total_records
          : clientArray.length;

      setClients(clientArray);
      setFilteredClients(clientArray);
      setSortedClients(clientArray);
      setTotalEntries(total);
    } else if (error) {
      setClientError(error.message);
    }
  }, [data, error]);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      const doRefetch = async () => {
        try {
          await refetch();
        } catch (err) {
          console.error("Error refetching clients:", err);
          setClientError(
            err instanceof Error ? err.message : "Failed to load clients."
          );
        }
      };

      // fire-and-forget the async refetch; void prevents unhandled promise lint warnings
      void doRefetch();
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
          Please log in to view clients.
        </p>
      </div>
    );
  }
  const [selectedEntries, setSelectedEntries] = useState(10);
  const [isEntriesDropdownOpen, setIsEntriesDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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

  const allColumns: {
    key: SortField;
    label: string;
    render?: (client: any, index?: number) => React.ReactNode;
  }[] = [
    {
      key: "id",
      label: "Sr. No.",
      render: (_, idx) => highlightMatch(String(startIndex + idx! + 1)),
    },
    {
      key: "company_name",
      label: "Company Name",
      render: (c) => highlightMatch(c.company_name),
    },
    {
      key: "display_name",
      label: "Display Name",
      render: (c) => highlightMatch(c.display_name),
    },
    {
      key: "gst_number",
      label: "GST Number",
      render: (c) => highlightMatch(c.gst_number),
    },
    {
      key: "state",
      label: "Place of Supply",
      render: (c) => highlightMatch(c.state),
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "id",
    "company_name",
    "display_name",
    "gst_number",
    "state",
  ]);

  const [showColumnModal, setShowColumnModal] = useState(false);
  const [tempColumns, setTempColumns] = useState<string[]>([]);

  useEffect(() => {
    if (showColumnModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showColumnModal, selectedColumns]);
  const [isOpen, setIsOpen] = useState(false);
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
              <span>Client List</span>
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
              <div className="absolute left-0 mt-1 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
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

          <div className="relative main-menu bg-[#fafafa]">
            <button
              onClick={toggleMenu}
              className="px-1.5 py-1 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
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
                  className="px-2 w-20 text-left text-xs font-medium text-gray-500 dark:text-gray-300 relative"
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
              {isLoadingClients ? (
                Array.from({ length: 15 }).map((_, index) => (
                  <ShimmerTable key={index} />
                ))
              ) : clientError ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-2 py-4 text-center text-red-500 dark:text-red-400"
                  >
                    Error: {clientError}
                  </td>
                </tr>
              ) : currentClients.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-2 py-4 text-center text-gray-500 dark:text-gray-400"
                  >
                    No clients found. Please refresh or try again later.
                  </td>
                </tr>
              ) : (
                currentClients.map((client, index) => (
                  <tr
                    key={client.id}
                    className="bg-white dark:bg-gray-900 border-b border-[#e3e3e3] dark:border-[#e5e5e5] hover:bg-gray-50 dark:hover:bg-gray-800 text-xs transition-colors duration-200"
                    onClick={() => handleRowClick(client.id)}
                  >
                    <td className="pl-2 "></td>
                    {selectedColumns.map((colKey) => {
                      const col = allColumns.find((c) => c.key === colKey);
                      return (
                        <td key={colKey} className="px-2 text-sm text-gray-600">
                          {col?.render
                            ? col.render(client, index)
                            : (client as any)[colKey]}
                        </td>
                      );
                    })}
                    <td
                      className="px-2 text-sm text-gray-600"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative action-menu">
                        <button
                          onClick={() => toggleActionMenu(client.id)}
                          className="p-1 text-gray-400 bg-[#F4F8FB] hover:text-gray-600 dark:hover:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 relative"
                          disabled={isProcessing}
                        >
                          {isProcessing && actionMenuOpen === client.id ? (
                            <div className=" px-2 animate-spin rounded-full  border-t-1 border-b-1 border-[#e3e3e3]"></div>
                          ) : (
                            <img
                              src="/images/icon/action-icon.svg"
                              alt="More actions"
                              className="w-4 h-4"
                            />
                          )}
                        </button>

                        {actionMenuOpen === client.id && (
                          <div
                            className="absolute w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50"
                            style={{ top: "100%" }}
                          >
                            <div className="py-1 flex flex-col">
                              <button
                                onClick={() =>
                                  handleClientAction("View", client.id)
                                }
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                disabled={isProcessing}
                              >
                                View
                              </button>
                              {client.is_active === 1 && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleClientAction("Edit", client.id)
                                    }
                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    disabled={isProcessing}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleClientAction("Delete", client.id)
                                    }
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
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

        {sortedClients.length > 0 && (
          <div className="flex border-t border-[#e3e3e3] flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-2 bg-white  dark:text-white text-xs gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-light text-xs">
                Showing {startIndex + 1}-{endIndex} of {sortedClients.length}{" "}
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
                    <div className="absolute text-[#5C5C5C] right-0 mt-1.5 w-12 bg-white dark:bg-gray-800 rounded-sm shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                      <div className="py-0.5">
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
                      Company Name
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedClient?.company_name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Display Name
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedClient?.display_name || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      GST Number(GST Treatment)
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedClient?.gst_number || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Place of supply(State)
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-xs">
                      {selectedClient?.state || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Address1
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-[12px]">
                      {selectedClient?.address || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5 mt-[-4px]">
                      Alternate Address
                    </label>
                    <div className="w-full px-2 py-2 border font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5]  dark:bg-gray-700 dark:text-gray-100 text-[12px]">
                      {selectedClient?.alternate_address || "-"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                      Status
                    </label>
                    <div className="w-full py-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-normal ${
                          selectedClient?.is_active === 1
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }`}
                      >
                        {selectedClient?.is_active === 1
                          ? "Active"
                          : "Inactive"}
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
                        Company Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Company Name"
                        value={formCompanyName}
                        onChange={(e) => setFormCompanyName(e.target.value)}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Display Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Display Name"
                        value={formDisplayName}
                        onChange={(e) => setFormDisplayName(e.target.value)}
                        className="w-full px-2 py-2 border font-normal border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        GST Number(GST Treatment)
                      </label>
                      <input
                        type="text"
                        placeholder="Enter GST Number"
                        value={formGstNumber}
                        onChange={(e) => setFormGstNumber(e.target.value)}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Place of supply(State)
                      </label>
                      <input
                        type="text"
                        placeholder="Place of supply"
                        value={formState}
                        onChange={(e) => setFormState(e.target.value)}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                        Address1
                      </label>
                      <textarea
                        placeholder="Address1"
                        rows={2}
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-[12px]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5 mt-[-4px]">
                        Alternate Address (Optional)
                      </label>
                      <textarea
                        placeholder="Alternate Address"
                        rows={2}
                        value={formAlternateAddress}
                        onChange={(e) =>
                          setFormAlternateAddress(e.target.value)
                        }
                        className="w-full px-2 py-2  font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-[12px]"
                      />
                    </div>

                    {formMode === "edit" && (
                      <div>
                        <label className="block text-sm font-normal text-black dark:text-gray-400 mb-0.5">
                          Status
                        </label>
                        <div className="w-full py-1">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-normal ${
                              selectedClient?.is_active === 1
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            }`}
                          >
                            {selectedClient?.is_active === 1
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
                    formMode === "create"
                      ? handleCreateClient
                      : handleUpdateClient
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

      {deleteConfirmOpen && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96 max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Are you sure you want to delete the client "
              {selectedClient.company_name}"? This action cannot be undone.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => handleDeleteClient(selectedClient.id)}
                disabled={isProcessing}
                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md disabled:opacity-50"
              >
                {isProcessing ? "Deleting..." : "Delete"}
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
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Create New
            </h2>
            <div className="space-y-4">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  openSideForm("create");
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
        onClose={() =>
          setAlertModal({ isOpen: false, message: "", isError: false })
        }
      />
    </div>
  );
};

export default ClientList;
