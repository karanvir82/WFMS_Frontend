"use client";
import Link from "next/link";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import EditEmployeeModal from "./EditEmployeeModal";
import Loader from "@/components/Loader/loader";
import { Employee } from "@/types/user";
import {
  useBulkUpload,
  useEmployeeById,
  useUpdateUserRole,
  useUser,
} from "@/hooks/useUser";
import { useRole } from "@/hooks/useRole";
import { useDeleteUser } from "@/hooks/useUser";

type Branch = {
  name: string;
  isDefault?: boolean;
  address?: string;
};

type AddressType = "Present" | "Permanent";

type EmployeeAddress = {
  type: AddressType;
  res_no: string;
  res_name: string;
  road_street: string;
  locality_area: string;
  city: string;
  state: string;
  pincode: string;
};

type EmployeeJobDetail = {
  designation: string;
  circle: string;
  branch: string;
  department: string;
  division: string;
  date_of_joining: string;
  date_of_leaving?: string;
};

type User = {
  id: number;
  name: string;
  email: string;
  image: string;
  circle: string;
  designation: string;
  roles: string;
  branches: Branch[];
  employee_code: string;
  phone: string;
  short_name: string;
  date_of_birth: string;
  gender: string;
  reported_to: string;
  // Add this line to include official_location
  official_location?: {
    latitude: string;
    longitude: string;
  };
  employeeAddresses: EmployeeAddress[];
  employeeJobDetail: EmployeeJobDetail;
};
const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;
// Base URL

const Users = () => {
  const { data: session, status: sessionStatus } = useSession();
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  // Change selectedUser state to use Employee type
  const [selectedUser, setSelectedUser] = useState<Employee | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  // const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  // Remove totalPages state, use derived value below
  // const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null
  );
  const [Loading, setLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(true);
  const router = useRouter();
  const [showFilter, setShowFilter] = useState({
    circle: false,
    designation: false,
    roles: false,
  });
  const [filters, setFilters] = useState({
    circle: "",
    designation: "",
    roles: "",
  });
  const [openRoleDropdownId, setOpenRoleDropdownId] = useState<number | null>(
    null
  );
  const [availableRoles, setAvailableRoles] = useState<
    { id: number; name: string }[]
  >([]);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<() => void>(
    () => () => {}
  );
  const [confirmMessage, setConfirmMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New states for bulk upload modal
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [bulkUploadRoleId, setBulkUploadRoleId] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUserModalAnimating, setIsUserModalAnimating] = useState(false);

  // New state for page size dropdown
  const [showPageSizeDropdown, setShowPageSizeDropdown] = useState(false);
  // Add this to your state declarations

  // Refs for click outside functionality
  const circleFilterRef = useRef<HTMLDivElement>(null);
  const designationFilterRef = useRef<HTMLDivElement>(null);
  const rolesFilterRef = useRef<HTMLDivElement>(null);
  const roleDropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const actionDropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>(
    {}
  );
  const userModalRef = useRef<HTMLDivElement>(null);
  const pageSizeDropdownRef = useRef<HTMLDivElement>(null);

  type FilterKey = "circle" | "designation" | "roles";

  const ShimmerRow = () => (
    <tr>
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
    </tr>
  );

  // Click outside functionality
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close user modal when clicking outside
      if (
        userModalRef.current &&
        !userModalRef.current.contains(target) &&
        selectedUser &&
        !isEditModalOpen
      ) {
        closeUserModal();
      }

      // Close page size dropdown
      if (
        pageSizeDropdownRef.current &&
        !pageSizeDropdownRef.current.contains(target)
      ) {
        setShowPageSizeDropdown(false);
      }

      // Close filter dropdowns
      if (
        circleFilterRef.current &&
        !circleFilterRef.current.contains(target)
      ) {
        setShowFilter((prev) => ({ ...prev, circle: false }));
      }
      if (
        designationFilterRef.current &&
        !designationFilterRef.current.contains(target)
      ) {
        setShowFilter((prev) => ({ ...prev, designation: false }));
      }
      if (rolesFilterRef.current && !rolesFilterRef.current.contains(target)) {
        setShowFilter((prev) => ({ ...prev, roles: false }));
      }

      // Close role dropdowns
      let shouldCloseRoleDropdown = true;
      Object.values(roleDropdownRefs.current).forEach((ref) => {
        if (ref && ref.contains(target)) {
          shouldCloseRoleDropdown = false;
        }
      });
      if (shouldCloseRoleDropdown) {
        setOpenRoleDropdownId(null);
      }

      // Close action dropdowns
      let shouldCloseActionDropdown = true;
      Object.values(actionDropdownRefs.current).forEach((ref) => {
        if (ref && ref.contains(target)) {
          shouldCloseActionDropdown = false;
        }
      });
      if (shouldCloseActionDropdown) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [selectedUser, isEditModalOpen]); // Added isEditModalOpen to dependencies

  // Handle Escape key to close modals and dropdowns
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // Close modals
        if (showBulkUploadModal) {
          closeBulkUploadModal();
        }
        if (showModal) {
          closeErrorModal();
        }
        if (showConfirmModal) {
          closeConfirmModal();
        }
        if (selectedUser) {
          closeUserModal();
        }

        // Close dropdowns
        setShowFilter({
          circle: false,
          designation: false,
          roles: false,
        });
        setOpenRoleDropdownId(null);
        setOpenDropdownId(null);
        setShowPageSizeDropdown(false);
      }
    };

    document.addEventListener("keydown", handleEscapeKey);
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [showBulkUploadModal, showModal, showConfirmModal, selectedUser]);

  // Handle user modal animation
  useEffect(() => {
    if (selectedUser) {
      // Small delay to ensure DOM is ready for animation
      setTimeout(() => {
        setIsUserModalAnimating(true);
      }, 10);
    }
  }, [selectedUser]);

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
    setShowPageSizeDropdown(false);
  };

  // Fetch with NextAuth token

  const {
    data: rolesData,
    error: rolesError,
    isLoading: rolesLoading,
    isFetching: rolesFetching,
    refetch: refetchRoles,
  } = useRole({
    page: currentPage,
    limit: pageSize,
    isActive: 1,
  });

  useEffect(() => {
    if (rolesData?.success && rolesData.data?.roles) {
      const activeRoles = rolesData.data.roles
        .filter((role: any) => role.is_active === 1)
        .map((role: any) => ({
          id: role.id,
          name: role.role_name,
        }));
      setAvailableRoles(activeRoles);
    } else if (rolesError) {
      console.error("Error fetching roles:", rolesError);
      setModalMessage("Failed to fetch roles.");
      setIsSuccess(false);
      setShowModal(true);
      setAvailableRoles([]);
    }
  }, [rolesData, rolesError]);

  // In your component - use centralized user hook
  const { data, error, isLoading, isFetching, refetch } = useUser(
    currentPage,
    pageSize,
    1
  );

  const { users, totalCount } = useMemo(() => {
    if (data?.success && data.data) {
      const payload = data.data;

      // employees array
      const employeesArray = Array.isArray(payload.employees)
        ? payload.employees
        : [];

      // total count
      const total =
        typeof payload.total_records === "number"
          ? payload.total_records
          : employeesArray.length;

      // filter active employees (client-side filtering as backup)
      const activeEmployees = employeesArray.filter(
        (emp: any) => emp.is_active === 1
      );

      // Map to User interface
      const mappedUsers: User[] = activeEmployees.map((emp: any) => ({
        id: emp.employee_id,
        name: [emp.first_name, emp.middle_name, emp.last_name]
          .filter(Boolean)
          .join(" "),
        email: emp.email,
        image: `https://i.pravatar.cc/40?img=${emp.employee_id % 10 || 1}`,
        circle: emp.job_details ? emp.job_details.circle : "",
        designation: emp.job_details ? emp.job_details.designation : "",
        is_active: emp.is_active || 1,
        roles: emp.role || "Employee",
        branches: [
          {
            name: emp.job_details ? emp.job_details.branch : "",
            isDefault: true,
            address: "",
          },
        ],
        employee_code: emp.employee_code,
        phone: emp.phone,
        short_name: emp.short_name,
        date_of_birth: emp.date_of_birth || "Unknown",
        gender: emp.gender,
        reported_to: emp.reported_to,
        official_location: emp.official_location
          ? {
              latitude: emp.official_location.latitude?.toString() || "",
              longitude: emp.official_location.longitude?.toString() || "",
            }
          : emp.latitude && emp.longitude
            ? {
                latitude: emp.latitude.toString(),
                longitude: emp.longitude.toString(),
              }
            : undefined,
        employeeAddresses:
          emp.addresses?.map((addr: any) => ({
            type: addr.type,
            res_no: addr.res_no,
            res_name: addr.res_name,
            road_street: addr.road_street,
            locality_area: addr.locality_area,
            city: addr.city,
            state: addr.state,
            pincode: addr.pincode.toString(),
          })) || [],
        employeeJobDetail: {
          designation: emp.job_details ? emp.job_details.designation : "",
          circle: emp.job_details ? emp.job_details.circle : "",
          branch: emp.job_details ? emp.job_details.branch : "",
          department: emp.job_details ? emp.job_details.department : "",
          division: emp.job_details ? emp.job_details.division : "",
          date_of_joining: emp.job_details
            ? emp.job_details.date_of_joining
            : "-",
          date_of_leaving: emp.job_details
            ? emp.job_details.date_of_leaving || ""
            : "",
          reported_to:
            emp.job_details?.reporting_manager || emp.reporting_manager || "",
        },
      }));

      return { users: mappedUsers, totalCount: total };
    } else if (error) {
      console.error("Error fetching users:", error);
      return { users: [], totalCount: 0 };
    }

    return { users: [], totalCount: 0 };
  }, [data, error]); // Remove pageSize from dependencies since it's handled by the hook

  // Then use useEffect only for side effects (modals, etc.)
  useEffect(() => {
    if (error) {
      setModalMessage(error.message || "Failed to fetch users");
      setIsSuccess(false);
      setShowModal(true);
    }
  }, [error]);

  // Add this useEffect to debug the API response

  // Fetch users
  // const fetchUsers = async (isInitialLoad = false) => {
  //   if (sessionStatus === "loading" || !session) return;

  //   try {
  //     if (isInitialLoad) {
  //       setLoading(true);
  //     } else {
  //       setIsTableLoading(true);
  //     }

  //     const response = await fetchWithAuth(
  //       `${BASE_URL}employee/all?page=${currentPage}&page_size=${pageSize}&is_active=1`
  //     );

  //     if (!response.ok) {
  //       throw new Error("Failed to fetch users");
  //     }

  //     const result = await response.json();
  //     if (result.success && result.data.employees) {
  //       const activeEmployees = result.data.employees.filter(
  //         (emp: any) => emp.is_active === 1
  //       );
  //       const mappedUsers: User[] = activeEmployees.map((emp: any) => ({
  //         id: emp.employee_id,
  //         name: [emp.first_name, emp.middle_name, emp.last_name]
  //           .filter(Boolean)
  //           .join(" "),
  //         email: emp.email,
  //         image: `https://i.pravatar.cc/40?img=${emp.employee_id % 10 || 1}`,
  //         circle: emp.job_details ? emp.job_details.circle : "",
  //         designation: emp.job_details ? emp.job_details.designation : "",
  //         roles: emp.role || "Employee",
  //         branches: [
  //           {
  //             name: emp.job_details ? emp.job_details.branch : "",
  //             isDefault: true,
  //             address: "",
  //           },
  //         ],
  //         employee_code: emp.employee_code,
  //         phone: emp.phone,
  //         short_name: emp.short_name,
  //         date_of_birth: emp.date_of_birth || "Unknown",
  //         gender: emp.gender,
  //         employeeAddresses:
  //           emp.addresses?.map((addr: any) => ({
  //             address_type: addr.type,
  //             res_no: addr.res_no,
  //             res_name: addr.res_name,
  //             road_street: addr.road_street,
  //             locality_area: addr.locality_area,
  //             city: addr.city,
  //             state: addr.state,
  //             pincode: addr.pincode.toString(),
  //           })) || [],
  //         employeeJobDetail: {
  //           designation: emp.job_details ? emp.job_details.designation : "",
  //           circle: emp.job_details ? emp.job_details.circle : "",
  //           branch: emp.job_details ? emp.job_details.branch : "",
  //           department: emp.job_details ? emp.job_details.department : "",
  //           division: emp.job_details ? emp.job_details.division : "",
  //           date_of_joining: emp.job_details
  //             ? emp.job_details.date_of_joining
  //             : "-",
  //           date_of_leaving: emp.job_details
  //             ? emp.job_details.date_of_leaving || ""
  //             : "",
  //         },
  //       }));
  //       setUsers(mappedUsers);
  //       setTotalCount(result.data.total_records || 0);
  //       // Don't set totalPages from API, calculate from filtered users
  //     } else {
  //       setUsers([]);
  //       setTotalCount(0);
  //       // Don't set totalPages from API, calculate from filtered users
  //       setModalMessage("Failed to fetch users.");
  //       setIsSuccess(false);
  //       setShowModal(true);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching users:", error);
  //     setUsers([]);
  //     setTotalCount(0);
  //     // Don't set totalPages from API, calculate from filtered users
  //     setModalMessage("Error fetching data from API.");
  //     setIsSuccess(false);
  //     setShowModal(true);
  //   } finally {
  //     if (isInitialLoad) {
  //       setLoading(false);
  //     } else {
  //       setIsTableLoading(false);
  //     }
  //   }
  // };

  // Fetch users and roles on mount and page change
  // Fetch roles on auth; user data is handled by react-query via `useUser`
  useEffect(() => {
    if (sessionStatus === "authenticated" && session) {
      refetchRoles();
    }
  }, [sessionStatus, session]);

  // Sync local loading states with react-query
  useEffect(() => {
    if (isLoading) {
      setLoading(true);
      setIsTableLoading(false);
    } else {
      setLoading(false);
    }

    if (isFetching && !isLoading) {
      setIsTableLoading(true);
    } else {
      setIsTableLoading(false);
    }
  }, [isLoading, isFetching]);

  const {
    data: employeeDetail,
    isLoading: isLoadingEmployee,
    error: EmployeeError,
  } = useEmployeeById(selectedEmployeeId ?? 0, !!selectedEmployeeId);
  // Handle bulk upload
  // Use the useBulkUpload hook from useUser

  const { mutate: bulkUpload, isPending: isBulkUploading } = useBulkUpload();

  const handleBulkUpload = async (file: File, roleId?: string) => {
    if (sessionStatus === "loading" || !session) {
      setModalMessage("Please wait for authentication.");
      setIsSuccess(false);
      setShowModal(true);
      return;
    }

    bulkUpload(
      { file, roleId },
      {
        onSuccess: async (result: any) => {
          setModalMessage(result.message || "Employees uploaded successfully.");
          setIsSuccess(true);
          setShowModal(true);
          setCurrentPage(1);
          await refetch();
          closeBulkUploadModal();
        },
        onError: (error: any) => {
          console.error("Error uploading file:", error);
          setModalMessage(error?.message || "Failed to upload employees");
          setIsSuccess(false);
          setShowModal(true);
        },
      }
    );
  };

  // Open bulk upload modal
  const openBulkUploadModal = () => {
    setShowBulkUploadModal(true);
  };

  // Close bulk upload modal
  const closeBulkUploadModal = () => {
    setShowBulkUploadModal(false);
    setBulkUploadRoleId("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle file selection in modal
  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (
      file &&
      file.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      setSelectedFile(file);
    } else {
      setModalMessage("Please select a valid XLSX file.");
      setIsSuccess(false);
      setShowModal(true);
      setSelectedFile(null);
    }
  };
  console.log(selectedUser);
  // Handle bulk upload submission
  const handleBulkUploadSubmit = () => {
    if (!selectedFile) {
      setModalMessage("Please select a file to upload.");
      setIsSuccess(false);
      setShowModal(true);
      return;
    }
    handleBulkUpload(selectedFile, bulkUploadRoleId || undefined);
  };

  // Download sample Excel file
  const downloadSampleFile = () => {
    // Create sample data
    const sampleData = [
      [
        "employee_code",
        "first_name",
        "middle_name",
        "last_name",
        "email",
        "phone",
        "date_of_birth",
        "gender",
        "designation",
        "circle",
        "branch",
        "department",
        "division",
        "date_of_joining",
      ],
      [
        "EMP001",
        "John",
        "M",
        "Doe",
        "john.doe@company.com",
        "1234567890",
        "1990-01-15",
        "Male",
        "Manager",
        "North",
        "Main Branch",
        "IT",
        "Software",
        "2023-01-01",
      ],
      [
        "EMP002",
        "Jane",
        "",
        "Smith",
        "jane.smith@company.com",
        "9876543210",
        "1985-05-20",
        "Female",
        "Developer",
        "South",
        "Branch 2",
        "IT",
        "Development",
        "2023-02-15",
      ],
    ];

    // Convert to CSV format
    const csvContent = sampleData.map((row) => row.join(",")).join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "employee_sample.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // Update user role with confirmation
  const { mutate: updateUserRole, isPending: isUpdatingRole } =
    useUpdateUserRole();

  const handleUpdateRole = async (employeeId: number, roleId: number) => {
    if (sessionStatus === "loading" || !session) return;

    updateUserRole(
      { employeeId, roleId },
      {
        onSuccess: (result: any) => {
          setModalMessage(result.message || "Role updated successfully.");
          setIsSuccess(true);
          setShowModal(true);
          setOpenRoleDropdownId(null);
          // Remove the setUsers call since we're using useMemo
          // The data will be refreshed when refetch() is called
        },
        onError: (error: any) => {
          console.error("Error updating role:", error);
          setModalMessage(error?.message || "Failed to update role.");
          setIsSuccess(false);
          setShowModal(true);
        },
      }
    );
  };

  // Show confirmation modal for role update
  const confirmUpdateRole = (
    employeeId: number,
    roleId: number,
    roleName: string
  ) => {
    setConfirmMessage(
      `Are you sure you want to assign the role "${roleName}" to this employee?`
    );
    setConfirmAction(() => () => handleUpdateRole(employeeId, roleId));
    setShowConfirmModal(true);
  };
  const openUserModal = (user: User) => {
    // Reset both states to ensure fresh data fetch
    setSelectedUser(null);
    setSelectedEmployeeId(null);

    // Small delay to ensure state is reset before opening new modal
    setTimeout(() => {
      setSelectedEmployeeId(user.id);
    }, 10);
  };
  // Use useEffect to set selectedUser when employeeDetail data is available
  // Use useEffect to set selectedUser when employeeDetail data is available
  useEffect(() => {
    if (employeeDetail && employeeDetail.success && selectedEmployeeId) {
      setSelectedUser(employeeDetail.data);
      setIsUserModalAnimating(true);
    }
  }, [employeeDetail, selectedEmployeeId]);
  const closeUserModal = () => {
    setIsUserModalAnimating(false);
    // Delay removing the user to allow animation to complete
    setTimeout(() => {
      setSelectedUser(null);
      setSelectedEmployeeId(null);
    }, 300);
  };

  const handleEditClick = (event?: React.MouseEvent) => {
    if (event) event.stopPropagation();
    setIsEditModalOpen(true);
    setIsUserModalAnimating(false); // <-- Add this line to close the detail modal
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setIsUserModalAnimating(false);
  };

  const handleUserUpdated = () => {
    setCurrentPage(1);
    // Reset all modal states
    setIsEditModalOpen(false);
    setSelectedUser(null);
    setSelectedEmployeeId(null);
    setIsEditModalOpen(false);

    refetch(); // Refresh users after update
  };

  // Delete user with confirmation
  const { mutate: deleteUser, isPending: isDeletingUser } = useDeleteUser();

  const handleDeleteUser = async (employeeId: number) => {
    if (sessionStatus === "loading" || !session) return;

    deleteUser(employeeId, {
      onSuccess: (result: any) => {
        setModalMessage(result.message || "User deleted successfully.");
        setIsSuccess(true);
        setShowModal(true);
        setOpenDropdownId(null);
        setSelectedUser(null);
        setCurrentPage(1);
        refetch(); // Refresh users
      },
      onError: (error: any) => {
        console.error("Error deleting user:", error);
        setModalMessage(error?.message || "Failed to delete user.");
        setIsSuccess(false);
        setShowModal(true);
      },
    });
  };

  // Show confirmation modal for delete
  const confirmDeleteUser = (employeeId: number) => {
    setConfirmMessage(
      "Are you sure you want to delete this employee? This action cannot be undone."
    );
    setConfirmAction(() => () => handleDeleteUser(employeeId));
    setShowConfirmModal(true);
  };

  const closeErrorModal = () => {
    setShowModal(false);
  };

  const closeConfirmModal = () => {
    setShowConfirmModal(false);
    setConfirmAction(() => () => {});
    setConfirmMessage("");
  };

  const executeConfirmedAction = () => {
    confirmAction();
    closeConfirmModal();
  };

  const toggleFilter = (key: FilterKey) => {
    setShowFilter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFilterChange = (key: FilterKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setShowFilter((prev) => ({ ...prev, [key]: false }));
  };

  const toggleRoleDropdown = (id: number) => {
    setOpenRoleDropdownId(openRoleDropdownId === id ? null : id);
  };

  const filteredUsers = users.filter((user) => {
    const matchesCircle =
      !filters.circle ||
      filters.circle === "All" ||
      user.circle === filters.circle;
    const matchesDesignation =
      !filters.designation ||
      filters.designation === "All" ||
      user.designation === filters.designation;
    const matchesRoles =
      !filters.roles || filters.roles === "All" || user.roles === filters.roles;
    return matchesCircle && matchesDesignation && matchesRoles;
  });
  // console.log("selectedUser:", selectedUser);
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortAsc) return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const toggleDropdown = (id: number) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  function pastelColorFromName(name: string) {
    const pastelColors = [
      "#A0C4FF",
      "#BDB2FF",
      "#FFC6FF",
      "#FFADAD",
      "#FFD6A5",
      "#9BF6FF",
      "#E0BBE4",
      "#D0F4DE",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash += name.charCodeAt(i);
    }
    return pastelColors[hash % pastelColors.length];
  }

  // Calculate total pages from filtered/sorted users
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  // Loading state for session
  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-[#e5e5e5] dark:text-gray-400">
            Loading session...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated state
  if (sessionStatus === "unauthenticated") {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Authentication Required
          </h2>
          <p className="text-[#e5e5e5] dark:text-gray-400 mb-4">
            Please log in to access this page.
          </p>
          <button
            onClick={() => router.push("/")}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (Loading) {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
        <div className="w-full ">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32 animate-pulse mb-4 sm:mb-0"></div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-24 animate-pulse"></div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-[#f4f8fb] dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Circle</th>
                    <th className="px-4 py-3 hidden md:table-cell">
                      Designation
                    </th>
                    <th className="px-4 py-3 hidden lg:table-cell">Roles</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 8 }).map((_, index) => (
                    <ShimmerRow key={`initial-shimmer-${index}`} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      <div className="w-full ">
        {/* Success/Error Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
              <h3
                className={`text-lg font-semibold ${isSuccess ? "text-green-600" : "text-red-600"} dark:${isSuccess ? "text-green-400" : "text-red-400"}`}
              >
                {isSuccess ? "Success" : "Error"}
              </h3>
              <p className="mt-2 text-gray-700 dark:text-[#e3e3e3]">
                {modalMessage}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={closeErrorModal}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Confirm Action
              </h3>
              <p className="mt-2 text-gray-700 dark:text-[#e3e3e3]">
                {confirmMessage}
              </p>
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  onClick={closeConfirmModal}
                  className="px-4 py-2 bg-[#e3e3e3] text-gray-800 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  onClick={executeConfirmedAction}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Upload Modal */}
        {showBulkUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-3 rounded-md shadow max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Bulk Upload Employees
              </h3>

              {/* Sample File Section */}
              <div className="mb-2 p-3 bg-blue-50 dark:bg-blue-900 rounded-md">
                <p className="text-sm text-[#1763D0] dark:text-[#1753D0] ">
                  Download the sample file to see the required format:
                </p>
                <button
                  onClick={downloadSampleFile}
                  className="text-[#1763D0] text-xs font-light hover:text-[#1753D0] dark:text-blue-400 dark:hover:text-blue-200  underline"
                >
                  📥 Download Sample Excel File
                </button>
              </div>

              {/* Role Selection (Optional) */}
              <div className="mb-2">
                <label className="block text-sm font-normal text-black dark:text-[#e3e3e3] mb-2">
                  Default Role (Optional)
                </label>
                <select
                  value={bulkUploadRoleId}
                  onChange={(e) => setBulkUploadRoleId(e.target.value)}
                  className={`w-full border border-[#e3e3e3] px-3 py-2 text-sm 
              focus:outline-none focus:ring-2 focus:ring-blue-500 
              dark:bg-gray-700 dark:border-[#e5e5e5] 
              ${!bulkUploadRoleId ? "text-[#b1b1b1]" : "text-black dark:text-white"}`}
                >
                  <option value="">No default role</option>
                  {availableRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  If selected, all uploaded employees will be assigned this role
                  by default
                </p>
              </div>

              {/* File Upload */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700  mb-2">
                  Select Excel File (.xlsx)
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".xlsx"
                  onChange={handleFileSelection}
                  className="w-full border text-[#b1b1b1] border-[#e3e3e3]  px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-[#e5e5e5] dark:text-white"
                />
                {selectedFile && (
                  <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                    ✓ {selectedFile.name} selected
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2">
                <button
                  onClick={handleBulkUploadSubmit}
                  disabled={!selectedFile}
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Upload
                </button>{" "}
                <button
                  onClick={closeBulkUploadModal}
                  className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          <div className="flex items-center space-x-2">
            <div className="relative status-dropdown">
              <button className="flex items-center space-x-2 text-xl font-medium text-black dark:text-black hover:text-black dark:hover:text-black">
                <span>Employee List</span>
                {/* <svg
                  className="w-4 h-4 text-[#e5e5e5]"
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
                </svg> */}
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs">
              <Link href="/admin/add">Add User</Link>

              <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                +
              </span>
            </button>
            <button
              onClick={openBulkUploadModal}
              className="pl-2 pr-1.5 py-0.5 border  bg-[#fafafa] border-[#E3e3e3] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-[#e3e3e3] hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-xs gap-1"
            >
              Bulk Upload
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-visible">
          <div className="overflow-x-auto overflow-visible">
            <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-1">
              <thead className="bg-[#F4F8FB] dark:bg-gray-700">
                <tr>
                  <th className="px-2 text-left text-xs font-medium text-gray-500 dark:text-[#e3e3e3] ">
                    <div className="flex items-center ">
                      Name
                      <button
                        onClick={() => setSortAsc(!sortAsc)}
                        className="text-gray-400 text-xs mt-[-2px] hover:text-black"
                      >
                        <span className="font-medium text-[10px] ml-[1px] ">
                          &#8597;
                        </span>
                      </button>
                    </div>
                  </th>
                  <th className="px-2 text-left text-xs font-medium text-gray-500 dark:text-[#e3e3e3] ">
                    <div
                      className="flex items-center  relative"
                      ref={circleFilterRef}
                    >
                      Circle
                      <button
                        onClick={() => setSortAsc(!sortAsc)}
                        className="text-gray-400 text-xs mt-[-2px] hover:text-black"
                      >
                        <span className="font-medium text-[10px] ml-[1px] ">
                          &#8597;
                        </span>
                      </button>
                      {showFilter.circle && (
                        <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs min-w-[120px]">
                          {[
                            "All",
                            ...Array.from(
                              new Set(users.map((user) => user.circle))
                            ),
                          ].map((val) => (
                            <div
                              key={val}
                              className="cursor-pointer hover:underline p-1 whitespace-nowrap"
                              onClick={() => handleFilterChange("circle", val)}
                            >
                              {val}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </th>
                  <th className="px-2 text-left text-xs font-medium text-gray-500 dark:text-[#e3e3e3] ">
                    <div
                      className="flex items-center  relative"
                      ref={designationFilterRef}
                    >
                      Designation
                      <button
                        onClick={() => toggleFilter("designation")}
                        className="text-gray-400 text-xs mt-[-2px] hover:text-black"
                      >
                        <span className="font-medium text-[10px] ml-[1px] ">
                          &#8597;
                        </span>
                      </button>
                      {showFilter.designation && (
                        <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs min-w-[120px]">
                          {[
                            "All",
                            ...Array.from(
                              new Set(users.map((user) => user.designation))
                            ),
                          ].map((val) => (
                            <div
                              key={val}
                              className="cursor-pointer hover:underline p-1 whitespace-nowrap"
                              onClick={() =>
                                handleFilterChange("designation", val)
                              }
                            >
                              {val}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </th>
                  <th className="px-2 text-left text-xs font-medium text-gray-500 dark:text-[#e3e3e3] ">
                    <div
                      className="flex items-center  relative"
                      ref={rolesFilterRef}
                    >
                      Roles
                      <button
                        onClick={() => toggleFilter("roles")}
                        className="text-gray-400 text-xs mt-[-2px] hover:text-black"
                      >
                        <span className="font-medium text-[10px] ml-[1px] ">
                          &#8597;
                        </span>
                      </button>
                      {showFilter.roles && (
                        <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs min-w-[120px]">
                          {[
                            "All",
                            ...Array.from(
                              new Set(users.map((user) => user.roles))
                            ),
                          ].map((val) => (
                            <div
                              key={val}
                              className="cursor-pointer hover:underline p-1 whitespace-nowrap"
                              onClick={() => handleFilterChange("roles", val)}
                            >
                              {val}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </th>
                  <th className="px-2 text-left text-xs font-medium text-gray-500 dark:text-[#e3e3e3] ">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {isTableLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <ShimmerRow key={`shimmer-${index}`} />
                  ))
                ) : sortedUsers.length > 0 ? (
                  // Only show users for the current page
                  sortedUsers
                    .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                    .map((user) => (
                      <tr
                        key={user.id}
                        className="bg-white dark:bg-gray-900 border-b border-[#e3e3e3] dark:border-[#e5e5e5] hover:bg-gray-50 dark:hover:bg-gray-800 text-xs transition-colors duration-200"
                      >
                        <td className="px-2 text-xs text-gray-600">
                          {" "}
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0`}
                              style={{
                                backgroundColor: pastelColorFromName(user.name),
                              }}
                            >
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-normal text-xs text-gray-900 dark:text-white truncate">
                                {user.name}
                              </div>
                              <div className="text-xs text-gray-500 truncate">
                                {user.email}
                              </div>
                              {/* Mobile view additional info */}
                              <div className="sm:hidden mt-1 text-xs text-[#e5e5e5] dark:text-gray-400">
                                <div>
                                  {user.circle} • {user.designation}
                                </div>
                                <div className="text-blue-600">
                                  {user.roles}
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 text-xs text-gray-600">
                          {" "}
                          {user.circle}
                        </td>
                        <td className="px-2 text-xs text-gray-600">
                          {" "}
                          {user.designation}
                        </td>
                        <td className="px-2 text-xs text-gray-600 relative">
                          <div
                            className="flex items-center gap-x-2 min-w-[100px]"
                            ref={(el) =>
                              (roleDropdownRefs.current[user.id] = el)
                            }
                          >
                            <span
                              className="cursor-pointer hover:underline"
                              onClick={() => toggleRoleDropdown(user.id)}
                              style={{ minWidth: "60px", textAlign: "left" }}
                            >
                              {user.roles}
                            </span>
                            <button
                              onClick={() => toggleRoleDropdown(user.id)}
                              className="text-gray-400 text-xs hover:text-black flex items-center"
                              style={{ paddingLeft: "2px" }}
                            >
                              ▼
                            </button>
                          </div>
                          {openRoleDropdownId === user.id && (
                            <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-1 bg-white border border-gray-200 shadow-lg rounded-md z-50 min-w-[160px] max-h-60 overflow-y-auto">
                              {rolesLoading ? (
                                <div className="p-1 text-gray-500">
                                  Loading roles...
                                </div>
                              ) : availableRoles.length > 0 ? (
                                availableRoles.map((role) => (
                                  <div
                                    key={role.id}
                                    className="cursor-pointer hover:underline p-1 whitespace-nowrap"
                                    onMouseDown={(e) => {
                                      e.stopPropagation();
                                      confirmUpdateRole(
                                        user.id,
                                        role.id,
                                        role.name
                                      );
                                    }}
                                  >
                                    {role.name}
                                  </div>
                                ))
                              ) : (
                                <div className="p-1 text-gray-500">
                                  No roles available
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-2  ">
                          <div
                            ref={(el) =>
                              (actionDropdownRefs.current[user.id] = el)
                            }
                            className="relative inline-block"
                          >
                            <button
                              onClick={() => openUserModal(user)}
                              className="text-[#e5e5e5] hover:text-gray-900 dark:text-[#e3e3e3] p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                              title="View Details"
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 25"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  fillRule="evenodd"
                                  clipRule="evenodd"
                                  d="M11.9992 8.7743C9.88118 8.7743 8.16419 10.4913 8.16419 12.6093C8.16419 14.7273 9.88118 16.4443 11.9992 16.4443C14.1172 16.4443 15.8342 14.7273 15.8342 12.6093C15.8342 10.4913 14.1172 8.7743 11.9992 8.7743ZM9.66419 12.6093C9.66419 11.3197 10.7096 10.2743 11.9992 10.2743C13.2888 10.2743 14.3342 11.3197 14.3342 12.6093C14.3342 13.8989 13.2888 14.9443 11.9992 14.9443C10.7096 14.9443 9.66419 13.8989 9.66419 12.6093Z"
                                  fill="#323544"
                                />
                                <path
                                  fillRule="evenodd"
                                  clipRule="evenodd"
                                  d="M2.5809 8.9224C1.96404 9.99083 2.33012 11.357 3.39854 11.9739C3.88777 12.2563 3.88776 12.9625 3.39856 13.2449C2.33013 13.8618 1.96407 15.2279 2.58092 16.2964L4.09692 18.9222C4.71391 19.9908 6.08044 20.3568 7.14896 19.7399C7.63844 19.4573 8.25011 19.8106 8.25011 20.3754C8.25011 21.6092 9.2503 22.6094 10.4841 22.6094H13.5165C14.7502 22.6094 15.7501 21.6091 15.7501 20.3756C15.7501 19.8108 16.3615 19.458 16.8503 19.7402C17.9185 20.357 19.2845 19.991 19.9012 18.9227L21.4176 16.2963C22.0344 15.2279 21.6684 13.8617 20.6 13.2449C20.1108 12.9624 20.1108 12.2563 20.6 11.9739C21.8084 11.3571 22.0345 9.99089 21.4176 8.92247L19.9012 6.29604C19.2845 5.2278 17.9185 4.86179 16.8503 5.47854C16.3615 5.76076 15.7501 5.40794 15.7501 4.84314C15.7501 3.60961 14.7502 2.60938 13.5165 2.60938H10.4841C9.2503 2.60938 8.25011 3.60957 8.25011 4.84337C8.25011 5.40822 7.63842 5.76152 7.14894 5.47892C6.08042 4.86201 4.71388 5.22797 4.09689 6.29663L2.5809 8.9224ZM4.14854 10.6748C3.79755 10.4722 3.6773 10.0234 3.87994 9.6724L5.39593 7.04663C5.59863 6.69554 6.04772 6.57518 6.39894 6.77796C7.88811 7.63773 9.75011 6.56327 9.75011 4.84337C9.75011 4.43799 10.0787 4.10937 10.4841 4.10937L13.5165 4.10937C13.9216 4.10937 14.2501 4.43788 14.2501 4.84314C14.2501 6.56227 16.1112 7.63733 17.6003 6.77758C17.9511 6.57504 18.3997 6.69524 18.6022 7.04604L20.1186 9.67247C20.3212 10.0234 20.201 10.4722 19.85 10.6749C18.3608 11.5346 18.3608 13.6841 19.85 14.5439C20.2009 14.7465 20.3212 15.1953 20.1186 15.5463L18.6022 18.1727C18.3996 18.5235 17.9511 18.6437 17.6003 18.4412C16.1112 17.5815 14.2501 18.6565 14.2501 20.3756C14.2501 20.7809 13.9216 21.1094 13.5165 21.1094H10.4841C10.0787 21.1094 9.75011 20.7808 9.75011 20.3754C9.75011 18.6555 7.88812 17.5811 6.39896 18.4408C6.04774 18.6436 5.59866 18.5232 5.39596 18.1722L3.87996 15.5464C3.67732 15.1954 3.79757 14.7466 4.14856 14.5439C5.63778 13.6841 5.63775 11.5346 4.14854 10.6748Z"
                                  fill="#323544"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      No active employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {/* User Detail Modal */}
          {selectedUser && (
            <>
              {/* Backdrop */}
              <div
                className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
                  isUserModalAnimating ? "opacity-30" : "opacity-0"
                }`}
              />
              {/* Modal */}
              <div
                ref={userModalRef}
                className={`fixed top-0 right-0 h-full bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto z-50 transform transition-all duration-300 ease-in-out ${
                  isUserModalAnimating
                    ? "translate-x-0 opacity-100"
                    : "translate-x-full opacity-0"
                }`}
                style={{ width: "100%", maxWidth: "500px" }}
              >
                <div className="py-6 h-full">
                  <div className="flex">
                    <div className="w-full">
                      <div className="flex items-center justify-between px-3 pt-9">
                        <div className="flex items-center gap-4">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-lg font-medium"
                            style={{
                              backgroundColor: pastelColorFromName(
                                selectedUser?.core?.first_name
                              ),
                            }}
                          >
                            {selectedUser?.core?.first_name
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <div className="items-start justify-items-start">
                            <div className="flex  items-center gap-1">
                              <h3 className="text-md font-medium text-black dark:text-white">
                                {`${selectedUser?.core?.first_name} ${selectedUser?.core?.middle_name || ""} ${selectedUser?.core?.last_name || ""}`.trim()}
                              </h3>
                              <p className="text-xs mt-0.5">|</p>
                              <p className="text-xs mt-0.5">
                                <strong>Role:</strong>{" "}
                                {selectedUser?.core?.role?.role_name}
                              </p>
                            </div>
                            <p className="text-xs  text-black opacity-50">
                              {selectedUser?.core?.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 mt-[-20px]">
                          <button
                            onClick={handleEditClick}
                            className="flex items-center text-white bg-[#1763D0] text-xs py-1 px-3 rounded hover:bg-red-700"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M19.3028 3.7801C18.4241 2.90142 16.9995 2.90142 16.1208 7.15833L6.89439 15.1278C6.80735 15.2149 6.74306 15.322 6.70722 15.4398L5.8965 18.1036L8.56029 17.2928C8.67806 17.257 8.7852 17.1927 8.87225 17.1057L16.8417 9.13619L14.8639 7.15833ZM17.9024 8.07553L19.1593 6.81862C19.4522 6.52572 19.4522 6.05085 19.1593 5.75796L18.2421 4.84076C17.9492 4.54787 17.4743 4.54787 17.1814 4.84076L15.9245 6.09767L17.9024 8.07553Z"
                                fill="#FFFFFF"
                              />
                            </svg>
                            <span className="ml-1">Edit</span>
                          </button>
                          <button
                            onClick={() =>
                              toggleDropdown(selectedUser?.core?.employee_id)
                            }
                            className="px-3 py-1 bg-[#fafafa] border-[#e3e3e3] text-black rounded dark:bg-gray-800 text-xs  dark:text-white font-extrabold"
                          >
                            ⋮
                          </button>
                          {openDropdownId ===
                            selectedUser?.core?.employee_id && (
                            <div
                              ref={(el) =>
                                (actionDropdownRefs.current[
                                  selectedUser?.core?.employee_id
                                ] = el)
                              }
                              className="absolute right-11 top-17 z-10 bg-white border border-[#e3e3e3] dark:bg-gray-800 dark:border-[#e5e5e5] rounded shadow-md text-sm"
                            >
                              <button className="block w-full text-left px-4 py-2 text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                                Inactive
                              </button>
                              <button
                                onClick={() =>
                                  confirmDeleteUser(
                                    selectedUser?.core?.employee_id
                                  )
                                }
                                className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                          <button
                            onClick={closeUserModal}
                            className="text-md font-normal text-black bg-[#fafafa] rounded dark:text-gray-100 hover:text-gray-700 dark:hover:text-[#e3e3e3] px-2  hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                            aria-label="Close modal"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      <div className="text-sm flex  px-3 pt-4 pb-2  gap-5 relative border-b border-[#e3e3e3] ">
                        <div className="font-semibold text-sm text-blck">
                          Overview
                        </div>
                        <div className="font-semibold text-sm text-blck">
                          About
                        </div>
                        <div className="font-semibold text-sm text-blck">
                          Details
                        </div>
                      </div>
                      <div className="px-3 space-y-3 text-xs mt-2">
                        <div className="border-b border-[#e3e3e3]   overflow-hidden">
                          <div className=" px-4 py-1 text-sm font-medium text-black">
                            Employee Information
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white">
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Employee Code:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.core?.employee_code}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">Name:</span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {`${selectedUser?.core?.first_name} ${selectedUser?.core?.middle_name || ""} ${selectedUser?.core?.last_name || ""}`.trim()}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Email:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.core?.email}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Phone:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.core?.phone}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Short Name:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.core?.short_name}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Reported To:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.reported_to?.name || "N/A"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Date of Birth:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.core?.dob}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Gender:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.core?.gender}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className=" border-b border-[#e3e3e3]  overflow-hidden">
                          <div className=" px-4 py-1 text-sm font-medium text-black">
                            Job Details
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white">
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Designation:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.job_details?.designation}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Branch:
                              </span>{" "}
                              <span className="font-normal text-sm text-black capitalize">
                                {" "}
                                {selectedUser?.job_details?.branch}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm ">
                                Department:
                              </span>{" "}
                              <span className="font-normal text-sm text-black ">
                                {" "}
                                {selectedUser?.job_details?.department}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm ">
                                Division:
                              </span>{" "}
                              <span className="font-normal text-sm text-black capitalize">
                                {" "}
                                {selectedUser?.job_details?.division}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Date of Joining:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.job_details?.date_of_joining}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Date of Leaving:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.job_details?.date_of_leaving}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Office Latitude Address:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.official_location?.latitude ||
                                  "N/A"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Office Longitude Address:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.official_location?.longitude ||
                                  "N/A"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-normal text-sm">
                                Circle:
                              </span>{" "}
                              <span className="font-normal text-sm text-black">
                                {" "}
                                {selectedUser?.job_details?.circle}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Edit Employee Modal */}
          {isEditModalOpen && selectedUser && (
            <EditEmployeeModal
              user={selectedUser}
              onClose={closeEditModal}
              onUserUpdated={handleUserUpdated}
              onCloseUserModal={closeUserModal}
            />
          )}

          {/* Footer with Pagination and Page Size Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-3 bg-white dark:bg-gray-800 dark:text-white text-xs gap-4 border-t">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-[#5C5C5C] font-thin text-xs">
                Showing {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, totalCount)} of {totalCount}{" "}
                entries
              </div>

              {/* Page Size Selector */}
              <div className="flex items-center space-x-2">
                <label
                  htmlFor="entriesPerPage"
                  className="text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light pl-3"
                >
                  Entries per page:
                </label>

                <div className="relative" ref={pageSizeDropdownRef}>
                  <button
                    onClick={() =>
                      setShowPageSizeDropdown(!showPageSizeDropdown)
                    }
                    className="flex items-center gap-1 px-2 py-0.5 border border-[#e3e3e3] rounded text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <span>{pageSize}</span>
                    <svg
                      className={`w-4 h-4 text-gray-600 transform transition-transform ${
                        showPageSizeDropdown ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {showPageSizeDropdown && (
                    <div className="absolute left-0 mt-[6px] w-14 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                      <div className="py-1">
                        {[10, 20, 50, 100, 200].map((size) => (
                          <button
                            key={size}
                            onClick={() => handlePageSizeChange(size)}
                            className={`w-full text-left px-4 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${
                              pageSize === size
                                ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1 || isTableLoading}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isTableLoading && currentPage > 1 ? (
                  <div className="flex items-center gap-1">
                    <div className="w-2.5 h-2.5 border border-[#e3e3e3] border-t-transparent rounded-full animate-spin"></div>
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                  </div>
                ) : (
                  <>
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                  </>
                )}
              </button>
              <p className="px-2 text-xs text-[#5C5C5C] dark:text-[#5C5C5C] font-light">
                {currentPage} of {totalPages} Pages
              </p>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages || isTableLoading}
                className="px-3 py-1 border border-[#e3e3e3] rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isTableLoading && currentPage < totalPages ? (
                  <div className="flex items-center gap-1">
                    <span className="hidden sm:inline">Next</span>
                    <span className="sm:hidden">Next</span>
                    <div className="w-3 h-3 border border-[#e3e3e3] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <>
                    <span className="hidden sm:inline">Next</span>
                    <span className="sm:hidden">Next</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Users;
