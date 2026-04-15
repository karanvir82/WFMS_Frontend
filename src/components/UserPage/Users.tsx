"use client";
import Link from "next/link";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { useAuthSession } from "@/hooks/useAuthSession";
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
import { toast } from "sonner";
import { usePermissions, PermissionAction } from "@/hooks/usePermissions";
import {
  approve,
  User,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";
import Pagination from "../TableComponent/pagination";
import Breadcrumbs from "../Breadcrumbs/Breadcrumb";
import { userHref, userLabel } from "@/utils/breadCrumbsConstant";
import { getUsers } from "@/lib/api/user/userApi";
import ExportAttendanceModal from "@/components/Attendance/ExportAttendanceModal";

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
  official_location?: {
    latitude: string;
    longitude: string;
  };
  employeeAddresses: EmployeeAddress[];
  employeeJobDetail: EmployeeJobDetail;
};

// Define sorting types
type SortField = "name" | "circle" | "designation" | "roles";
type SortDirection = "asc" | "desc";

const LoadingOverlay: React.FC = () => <Loader isLoading={true} />;

const Users = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<Employee | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null,
  );
  // const [Loading, setLoading] = useState(true);
  // const [isTableLoading, setIsTableLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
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
    null,
  );
  const [availableRoles, setAvailableRoles] = useState<
    { id: number; name: string }[]
  >([]);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<() => void>(
    () => () => {},
  );
  const [confirmMessage, setConfirmMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [bulkUploadRoleId, setBulkUploadRoleId] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUserModalAnimating, setIsUserModalAnimating] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [showPageSizeDropdown, setShowPageSizeDropdown] = useState(false);

  const circleFilterRef = useRef<HTMLDivElement>(null);
  const designationFilterRef = useRef<HTMLDivElement>(null);
  const rolesFilterRef = useRef<HTMLDivElement>(null);
  const roleDropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const actionDropdownRefs = useRef<{ [key: number]: HTMLDivElement | null }>(
    {},
  );
  const userModalRef = useRef<HTMLDivElement>(null);
  const pageSizeDropdownRef = useRef<HTMLDivElement>(null);

  // Sorting state
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Permission checks
  const { hasPermission } = usePermissions();
  const canView = hasPermission(User, view);
  const canCreate = hasPermission(User, create);
  const canEdit = hasPermission(User, edit);
  const canDelete = hasPermission(User, Delete);
  const canApprove = hasPermission(User, approve);
  const hasFullAccess = hasPermission(User, full_access);

  // Check if user has any permission to access this page
  const hasAnyUserPermission = useMemo(() => {
    return (
      canView ||
      canCreate ||
      canEdit ||
      canDelete ||
      canApprove ||
      hasFullAccess
    );
  }, [canView, canCreate, canEdit, canDelete, canApprove, hasFullAccess]);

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
      {(canView || canEdit || canDelete) && (
        <td className="px-2 py-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
        </td>
      )}
    </tr>
  );

  // Handle sort click
  const handleSort = (field: SortField) => {
    if (!canView && !hasFullAccess) {
      toast.error("You don't have permission to sort users");
      return;
    }

    const newDirection: SortDirection =
      sortField === field && sortDirection === "asc" ? "desc" : "asc";

    setSortField(field);
    setSortDirection(newDirection);
  };

  // Reset sorting
  const resetSorting = () => {
    setSortField(null);
    setSortDirection("asc");
    setCurrentPage(1); // Go back to first page
  };

  // Click outside functionality
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        userModalRef.current &&
        !userModalRef.current.contains(target) &&
        selectedUser &&
        !isEditModalOpen
      ) {
        closeUserModal();
      }

      if (
        pageSizeDropdownRef.current &&
        !pageSizeDropdownRef.current.contains(target)
      ) {
        setShowPageSizeDropdown(false);
      }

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

      let shouldCloseRoleDropdown = true;
      Object.values(roleDropdownRefs.current).forEach((ref) => {
        if (ref && ref.contains(target)) {
          shouldCloseRoleDropdown = false;
        }
      });
      if (shouldCloseRoleDropdown) {
        setOpenRoleDropdownId(null);
      }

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
  }, [selectedUser, isEditModalOpen]);

  // Handle Escape key to close modals and dropdowns
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showBulkUploadModal) {
          closeBulkUploadModal();
        }
        if (showConfirmModal) {
          closeConfirmModal();
        }
        if (selectedUser) {
          closeUserModal();
        }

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
      setTimeout(() => {
        setIsUserModalAnimating(true);
      }, 10);
    }
  }, [selectedUser]);

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    setShowPageSizeDropdown(false);
  };

  const {
    data: rolesData,
    error: rolesError,
    isLoading: rolesLoading,
  } = useRole({
    is_all: true,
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
      toast.error("Failed to fetch roles.");
      setAvailableRoles([]);
    }
  }, [rolesData, rolesError]);

  // Server-side pagination - pass page and pageSize to useUser hook
  const { data, error, isLoading, isFetching, refetch } = useUser({
    page: currentPage,
    pageSize: pageSize,
    isActive: 1,
    enabled: canView,
  });

  // Extract users and pagination info from API response
  const {
    users,
    totalCount,
    currentPage: serverCurrentPage,
    totalPages,
  } = useMemo(() => {
    if (data?.success && data.data) {
      const payload = data.data;
      const employeesArray = Array.isArray(payload.employees)
        ? payload.employees
        : [];

      // Get pagination info from API response
      const total = payload.total_count || 0;
      const currentPage = payload.current_page || 1;
      const totalPages = payload.total_pages || Math.ceil(total / pageSize);

      const activeEmployees = employeesArray.filter(
        (emp: any) => emp.is_active === 1,
      );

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

      return {
        users: mappedUsers,
        totalCount: total,
        currentPage: currentPage,
        totalPages: totalPages,
      };
    } else if (error) {
      console.error("Error fetching users:", error);
      return { users: [], totalCount: 0, currentPage: 1, totalPages: 1 };
    }

    return { users: [], totalCount: 0, currentPage: 1, totalPages: 1 };
  }, [data, error, pageSize]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to fetch users");
    }
  }, [error]);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      // refetchRoles(); // This function doesn't exist in this scope
    }
  }, [sessionStatus]);

  // useEffect(() => {
  //   if (isLoading) {
  //     setLoading(true);
  //     setIsTableLoading(false);
  //   } else {
  //     setLoading(false);
  //   }

  //   if (isFetching && !isLoading) {
  //     setIsTableLoading(true);
  //   } else {
  //     setIsTableLoading(false);
  //   }
  // }, [isLoading, isFetching]);
  // Combined loading state (like SiteList)

  const {
    data: employeeDetail,
    isLoading: isLoadingEmployee,
    error: EmployeeError,
  } = useEmployeeById(selectedEmployeeId ?? 0, !!selectedEmployeeId);

  const { mutate: bulkUpload, isPending: isBulkUploading } = useBulkUpload();

  const handleImport = () => {
    router.push("/admin/users/UsersUpload");
    console.log("Import clicked");
    setIsMenuOpen(false);
  };
  const flattenObject = (
    value: any,
    prefix = "",
    result: Record<string, string | number | boolean | null> = {},
  ) => {
    if (value === null || value === undefined) {
      if (prefix) result[prefix] = "";
      return result;
    }

    if (Array.isArray(value)) {
      result[prefix] = JSON.stringify(value);
      return result;
    }

    if (value instanceof Date) {
      result[prefix] = value.toISOString();
      return result;
    }

    if (typeof value === "object") {
      Object.keys(value).forEach((key) => {
        const nextPrefix = prefix ? `${prefix}.${key}` : key;
        flattenObject(value[key], nextPrefix, result);
      });
      return result;
    }

    if (prefix) result[prefix] = value;
    return result;
  };

  const handleExport = () => {
    if (!canView && !hasFullAccess) {
      toast.error("You don't have permission to export users");
      return;
    }
    setIsExportModalOpen(true);
    setIsMenuOpen(false);
  };

  const isWithinDateRange = (
    value: string | undefined,
    fromDate: string,
    toDate: string,
  ) => {
    if (!value) return false;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return false;

    const start = new Date(`${fromDate}T00:00:00`);
    const end = new Date(`${toDate}T23:59:59.999`);
    return parsed >= start && parsed <= end;
  };

  const handleConfirmExport = async ({
    from_date,
    to_date,
    file_type,
  }: {
    from_date: string;
    to_date: string;
    file_type: "csv" | "xls";
  }) => {
    const buildAddressFields = (addresses: any[] = []) => {
      const fields: Record<string, string | number | boolean | null> = {};

      addresses.forEach((addr, index) => {
        const type = String(addr?.type || "unknown").toLowerCase();
        (Object.entries(addr || {}) as [string, unknown][]).forEach(
          ([key, value]) => {
            if (
              key === "type" ||
              key.toLowerCase() === "id" ||
              key.toLowerCase().includes("created_at") ||
              key.toLowerCase().includes("updated_at")
            )
              return;

            const normalizedKey = key.replace(/_/g, "");
            const fieldKey = `${type}-${normalizedKey}`;
            let safeValue: string | number | boolean | null = "";

            if (value === null || value === undefined) {
              safeValue = "";
            } else if (value instanceof Date) {
              safeValue = value.toISOString();
            } else if (
              typeof value === "string" ||
              typeof value === "number" ||
              typeof value === "boolean"
            ) {
              safeValue = value;
            } else if (typeof value === "object") {
              safeValue = JSON.stringify(value);
            } else {
              safeValue = String(value);
            }

            fields[fieldKey] = safeValue;
          },
        );
      });

      return fields;
    };

    try {
      const response = await getUsers({
        isActive: 1,
        is_export: true,
        from_date,
        to_date,
        is_all: true,
      });

      const employees = response?.data?.employees ?? [];
      if (!employees.length) {
        toast.error("No data found");
        return;
      }

      const filteredEmployees = employees.filter((emp: any) => {
        const createdAt = emp?.core?.created_at ?? emp?.created_at;
        return isWithinDateRange(createdAt, from_date, to_date);
      });

      if (!filteredEmployees.length) {
        toast.error("No data found in selected date range");
        return;
      }

      const flattenedRows = filteredEmployees.map((emp: any) => {
        const addresses = emp?.all_details?.addresses ?? emp?.addresses ?? [];
        const addressFields = buildAddressFields(addresses);
        const reportingManagerName =
          emp?.all_details?.reporting_manager?.name ||
          emp?.job_details?.reporting_manager?.name ||
          emp?.job_details?.reporting_manager ||
          "";
        const exportEmp = {
          ...emp,
          reporting_manager_name: reportingManagerName,
          all_details: emp?.all_details
            ? { ...emp.all_details, addresses: undefined }
            : emp?.all_details,
          ...addressFields,
        };

        return flattenObject(exportEmp);
      });

      // Map for custom export labels
      const exportLabelMap: Record<string, string> = {
        employee_code: "Employee Code",
        first_name: "First Name",
        middle_name: "Middle Name",
        last_name: "Last Name",
        name: "Full Name",
        short_name: "Short Name",
        date_of_birth: "Date of Birth",
        gender: "Gender",
        email: "Email",
        phone: "Phone",
        is_active: "Is Active",

        role: "Role",
        designation: "Designation",
        circle: "Circle",
        branch: "Branch",
        department: "Department",
        division: "Division",
        date_of_joining: "Date Of Joining",
        date_of_leaving: "Date Of Leaving",
        // Map job_details.* to fields.*

        reporting_manager_name: "Reporting Manager",
        // all_details.personal_details.*
        "all_details.reporting_manager.name": "Reporting Manager",
        // "all_details.reporting_manager.code": "Manager Code",
        // "all_details.reporting_manager.email": "Manager Email",

        "all_details.personal_details.fathers_name": "Father Name",
        "all_details.personal_details.mothers_name": "Mother Name",
        "all_details.personal_details.marital_status": "Marital Status",
        "all_details.personal_details.spouse_name": "Spouse Name",
        "all_details.personal_details.alternate_phone": "Alternate Phone",
        "all_details.personal_details.pan_no": "PAN",
        "all_details.personal_details.adhar_no": "Aadhaar",

        // all_details.official_location.*

        "all_details.official_location.latitude": "Official Latitude",
        "all_details.official_location.longitude": "Official Longitude",
      };

      // Get all headers from flattened rows, excluding 'employee_id' and job_details.*
      const headers = Array.from(
        new Set(flattenedRows.flatMap((row) => Object.keys(row))),
      ).filter(
        (header) =>
          header !== "employee_id" &&
          !header.startsWith("job_details.") &&
          header !== "all_details.official_location.is_active" &&
          header !== "all_details.personal_details.id" &&
          header !== "all_details.addresses" &&
          !header.includes("created_at") &&
          !header.includes("updated_at") &&
          !header.includes("id") &&
          header !== "all_details.personal_details" &&
          header !== "all_details.reporting_manager.code" &&
          header !== "all_details.reporting_manager.email",
      );

      // Map headers to export labels if present
      const exportHeaders = headers.map(
        (header) => exportLabelMap[header] || header,
      );

      // Map normalized rows to use export headers
      const normalizedRows = flattenedRows.map((row) => {
        const normalized: Record<string, string | number | boolean | null> = {};
        headers.forEach((header, idx) => {
          const exportHeader = exportHeaders[idx];
          normalized[exportHeader] = row[header] ?? "";
        });
        return normalized;
      });

      if (file_type === "csv") {
        const csvRows = normalizedRows.map((row) =>
          exportHeaders
            .map(
              (header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`,
            )
            .join(","),
        );
        const csv = "\uFEFF" + [exportHeaders.join(","), ...csvRows].join("\n");
        const blob = new Blob([csv], {
          type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `users_export_${from_date}_to_${to_date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      if (file_type === "xls") {
        const worksheet = XLSX.utils.json_to_sheet(normalizedRows, {
          header: exportHeaders,
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
        XLSX.writeFile(workbook, `users_export_${from_date}_to_${to_date}.xls`);
      }

      toast.success(`Exported ${normalizedRows.length} users`);
      setIsExportModalOpen(false);
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Export failed");
    }
  };
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleBulkUpload = async (file: File, roleId?: string) => {
    if (sessionStatus === "loading") {
      toast.error("Please wait for authentication.");
      return;
    }

    if (!canCreate && !hasFullAccess) {
      toast.error("You don't have permission to bulk upload users");
      return;
    }

    bulkUpload(
      { file, roleId },
      {
        onSuccess: async (result: any) => {
          toast.success(result.message || "Employees uploaded successfully.");
          setCurrentPage(1);
          await refetch();
          closeBulkUploadModal();
        },
        onError: (error: any) => {
          console.error("Error uploading file:", error);
          toast.error(error?.message || "Failed to upload employees");
        },
      },
    );
  };

  const openBulkUploadModal = () => {
    if (!canCreate && !hasFullAccess) {
      toast.error("You don't have permission to bulk upload users");
      return;
    }
    setShowBulkUploadModal(true);
  };

  const closeBulkUploadModal = () => {
    setShowBulkUploadModal(false);
    setBulkUploadRoleId("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (
      file &&
      file.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      setSelectedFile(file);
    } else {
      toast.error("Please select a valid XLSX file.");
      setSelectedFile(null);
    }
  };

  const handleBulkUploadSubmit = () => {
    if (!selectedFile) {
      toast.error("Please select a file to upload.");
      return;
    }
    handleBulkUpload(selectedFile, bulkUploadRoleId || undefined);
  };

  const downloadSampleFile = () => {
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

    const csvContent = sampleData.map((row) => row.join(",")).join("\n");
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

  const { mutate: updateUserRole, isPending: isUpdatingRole } =
    useUpdateUserRole();

  const handleUpdateRole = async (employeeId: number, roleId: number) => {
    if (sessionStatus === "loading" || !token) return;

    if (!canEdit && !hasFullAccess) {
      toast.error("You don't have permission to update user roles");
      return;
    }

    updateUserRole(
      { employeeId, roleId },
      {
        onSuccess: (result: any) => {
          toast.success(result.message || "Role updated successfully.");
          setOpenRoleDropdownId(null);
          refetch(); // Refresh the data after role update
        },
        onError: (error: any) => {
          console.error("Error updating role:", error);
          toast.error(error?.message || "Failed to update role.");
        },
      },
    );
  };

  const confirmUpdateRole = (
    employeeId: number,
    roleId: number,
    roleName: string,
  ) => {
    setConfirmMessage(
      `Are you sure you want to assign the role "${roleName}" to this employee?`,
    );
    setConfirmAction(() => () => handleUpdateRole(employeeId, roleId));
    setShowConfirmModal(true);
  };

  const openUserModal = (user: User) => {
    if (!canView && !hasFullAccess) {
      toast.error("You don't have permission to view user details");
      return;
    }
    setSelectedUser(null);
    setSelectedEmployeeId(null);

    setTimeout(() => {
      setSelectedEmployeeId(user.id);
    }, 10);
  };

  useEffect(() => {
    if (employeeDetail && employeeDetail.success && selectedEmployeeId) {
      setSelectedUser(employeeDetail.data);
      setIsUserModalAnimating(true);
    }
  }, [employeeDetail, selectedEmployeeId]);

  const closeUserModal = () => {
    setIsUserModalAnimating(false);
    setTimeout(() => {
      setSelectedUser(null);
      setSelectedEmployeeId(null);
    }, 300);
  };

  const handleEditClick = (event?: React.MouseEvent) => {
    if (event) event.stopPropagation();

    if (!canEdit && !hasFullAccess) {
      toast.error("You don't have permission to edit users");
      return;
    }

    setIsEditModalOpen(true);
    setIsUserModalAnimating(false);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setIsUserModalAnimating(false);
  };

  const handleUserUpdated = () => {
    setCurrentPage(1);
    setIsEditModalOpen(false);
    setSelectedUser(null);
    setSelectedEmployeeId(null);
    setIsEditModalOpen(false);
    refetch();
  };

  const { mutate: deleteUser, isPending: isDeletingUser } = useDeleteUser();

  const handleDeleteUser = async (employeeId: number) => {
    if (sessionStatus === "loading" || !token) return;

    if (!canDelete && !hasFullAccess) {
      toast.error("You don't have permission to delete users");
      return;
    }

    deleteUser(employeeId, {
      onSuccess: (result: any) => {
        setOpenDropdownId(null);
        setSelectedUser(null); // This already closes the modal
        setSelectedEmployeeId(null); // This already closes the modal
        setCurrentPage(1);
        refetch();
        resetSorting(); // Reset sorting after delete
      },
      onError: (error: any) => {
        console.error("Error deleting user:", error);
        toast.error(error?.message || "Failed to delete user.");
      },
    });
  };

  const confirmDeleteUser = (employeeId: number) => {
    setConfirmMessage(
      "Are you sure you want to delete this employee? This action cannot be undone.",
    );
    setConfirmAction(() => () => {
      handleDeleteUser(employeeId);
      // Close the user modal when delete is confirmed
    });
    setIsUserModalAnimating(false);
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
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const toggleRoleDropdown = (id: number) => {
    if (!canEdit && !hasFullAccess) {
      toast.error("You don't have permission to update user roles");
      return;
    }
    setOpenRoleDropdownId(openRoleDropdownId === id ? null : id);
  };

  // Apply client-side filtering only if needed, otherwise use server-side data as is
  const filteredUsers = useMemo(() => {
    if (filters.circle || filters.designation || filters.roles) {
      return users.filter((user) => {
        const matchesCircle =
          !filters.circle ||
          filters.circle === "All" ||
          user.circle === filters.circle;
        const matchesDesignation =
          !filters.designation ||
          filters.designation === "All" ||
          user.designation === filters.designation;
        const matchesRoles =
          !filters.roles ||
          filters.roles === "All" ||
          user.roles === filters.roles;
        return matchesCircle && matchesDesignation && matchesRoles;
      });
    }
    return users;
  }, [users, filters]);

  // Apply client-side sorting
  const sortedUsers = useMemo(() => {
    if (!sortField) return filteredUsers;

    const sorted = [...filteredUsers];
    const dir = sortDirection === "asc" ? 1 : -1;

    sorted.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (typeof aVal === "string" && typeof bVal === "string") {
        return aVal.localeCompare(bVal) * dir;
      }

      return String(aVal).localeCompare(String(bVal)) * dir;
    });

    return sorted;
  }, [filteredUsers, sortField, sortDirection]);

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

  // Use server-side pagination info
  const displayTotalPages = totalPages;
  const displayCurrentPage = currentPage;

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

  // No permissions state
  if (!hasAnyUserPermission) {
    return (
      <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <svg
              className="h-12 w-12 text-red-600 dark:text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md">
            You don't have the necessary permissions to access the employee
            management section. Please contact your administrator if you believe
            this is an error.
          </p>
          <button
            onClick={() => router.push("/admin")}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container bg-white dark:bg-gray-900 pb-1.5 ">
      <ExportAttendanceModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleConfirmExport}
      />
      <div className="w-full ">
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

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2">
                <button
                  onClick={handleBulkUploadSubmit}
                  disabled={!selectedFile}
                  className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Upload
                </button>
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
        <div className="flex justify-between items-center mb-1 mt-[-10px]">
          <div className="flex items-center space-x-2">
            <div className="relative status-dropdown">
              <button className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-black hover:text-black dark:hover:text-black">
                <span>Employee List</span>
              </button>
            </div>
          </div>

          {(canCreate || hasFullAccess) && (
            <div className="flex items-center space-x-1">
              <Breadcrumbs items={[{ label: userLabel, href: userHref }]} />
              <Link
                href="/admin/add"
                className="!no-underline hover:!no-underline active:!no-underline"
                style={{ textDecoration: "none !important" }}
              >
                <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-sm">
                  Add User
                  <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                    +
                  </span>
                </button>
              </Link>
              <div className="relative bg-[#fafafa] main-menu">
                <button
                  onClick={toggleMenu}
                  className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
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
          )}
        </div>

        {/* Table Container */}
        <div className="border border-[#f1f1f1] ">
          <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-1">
            <thead className="bg-[#Eaeaea]/60">
              <tr>
                {/* Name column with sorting */}
                <th
                  className="px-2 cursor-pointer text-left text-sm 2xl:text-base font-normal text-[#2d2d2d] dark:text-gray-300"
                  onClick={() => handleSort("name")}
                >
                  <div className="flex cursor-pointer items-center space-x-0.5 relative">
                    <span className=" align-middle">Name</span>
                    <span className="flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-[#2d2d2d] hover:text-black text-[10px] font-normal 2xl:text-xs"
                      >
                        <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
                      </svg>
                    </span>
                  </div>
                </th>

                {/* Circle column with sorting and filter */}
                <th
                  className="px-2 cursor-pointer text-left text-sm 2xl:text-base font-normal text-[#2d2d2d] dark:text-gray-300"
                  onClick={() => handleSort("circle")}
                >
                  <div
                    className="flex cursor-pointer items-center space-x-0.5"
                    ref={circleFilterRef}
                  >
                    <span className=" align-middle">Circle</span>
                    <span className="flex items-center">
                      <span className="font-medium text-[10px] 2xl:text-xs">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="text-[#2d2d2d] hover:text-black text-[10px] font-normal 2xl:text-xs"
                        >
                          <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
                        </svg>
                      </span>
                    </span>
                    {showFilter.circle && (
                      <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs min-w-[120px]">
                        {[
                          "All",
                          ...Array.from(
                            new Set(users.map((user) => user.circle)),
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

                {/* Designation column with sorting and filter */}
                <th
                  className="px-2 cursor-pointer text-left text-sm 2xl:text-base font-normal text-[#2d2d2d] dark:text-gray-300"
                  onClick={() => handleSort("designation")}
                >
                  <div
                    className="flex cursor-pointer items-center space-x-0.5"
                    ref={designationFilterRef}
                  >
                    <span className=" align-middle">Designation</span>
                    <span className="flex items-center">
                      <span className="font-medium text-[10px] 2xl:text-xs">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="text-[#2d2d2d] hover:text-black text-[10px] font-normal 2xl:text-xs"
                        >
                          <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
                        </svg>
                      </span>
                    </span>
                    {showFilter.designation && (
                      <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs min-w-[120px]">
                        {[
                          "All",
                          ...Array.from(
                            new Set(users.map((user) => user.designation)),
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

                {/* Roles column with sorting and filter */}
                <th
                  className="px-2 cursor-pointer text-left text-sm 2xl:text-base font-normal text-[#2d2d2d] dark:text-gray-300"
                  onClick={() => handleSort("roles")}
                >
                  <div
                    className="flex cursor-pointer items-center space-x-0.5 relative"
                    ref={rolesFilterRef}
                  >
                    <span className=" align-middle">Roles</span>
                    <span className="flex items-center">
                      <span className="font-medium text-[10px] 2xl:text-xs">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="text-[#2d2d2d] hover:text-black text-[10px] font-normal 2xl:text-xs"
                        >
                          <path d="M12 3v18M8 8l4-4 4 4M16 16l-4 4-4-4" />
                        </svg>
                      </span>
                    </span>
                    {showFilter.roles && (
                      <div className="absolute top-full mt-1 text-[#2d2d2d] bg-white border shadow rounded z-10 p-3 text-sm min-w-[120px]">
                        {[
                          "All",
                          ...Array.from(
                            new Set(users.map((user) => user.roles)),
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

                {(canView || canEdit || canDelete) && (
                  <th className="px-2 cursor-pointer text-left text-sm 2xl:text-base font-normal text-[#2d2d2d] dark:text-gray-300">
                    Action
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {!canView && !hasFullAccess ? (
                <tr>
                  <td
                    colSpan={canView || canEdit || canDelete ? 5 : 4}
                    className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <svg
                        className="w-12 h-12 text-[#5C5C5C] mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      <p className="text-base font-medium text-[#5C5C5C]">
                        {" "}
                        You don't have permission to view user data
                      </p>
                      <p className="text-sm text-[#5C5C5C] mt-1">
                        Contact your administrator for access
                      </p>
                    </div>
                  </td>
                </tr>
              ) : isLoading ? (
                Array.from({ length: 10 }).map((_, index) => (
                  <ShimmerRow key={`shimmer-${index}`} />
                ))
              ) : sortedUsers.length > 0 ? (
                sortedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="bg-white dark:bg-gray-900 border-b border-[#f1f1f1] dark:border-[#e5e5e5] hover:bg-gray-50 dark:hover:bg-gray-800 text-base transition-colors duration-200"
                  >
                    <td className="px-2 text-sm 2xl:text-base font-normal text-[#5c5c5c]">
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
                          <div className="font-normal text-xs text-[#5c5c5c] dark:text-white truncate">
                            {user.name}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {user.email}
                          </div>
                          <div className="sm:hidden mt-1 text-xs text-[#5C5C5C] dark:text-gray-400">
                            <div>
                              {user.circle} • {user.designation}
                            </div>
                            <div className="text-blue-600">{user.roles}</div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 text-sm 2xl:text-base text-[#5C5C5C] font-normal">
                      {user.circle}
                    </td>
                    <td className="px-2 text-sm 2xl:text-base text-[#5C5C5C] font-normal">
                      {user.designation}
                    </td>
                    <td className="px-2 text-sm 2xl:text-base text-[#5C5C5C] font-normal relative">
                      {canEdit || hasFullAccess ? (
                        <div
                          className="flex items-center gap-x-2 min-w-[100px]"
                          ref={(el) => (roleDropdownRefs.current[user.id] = el)}
                        >
                          <span
                            className="cursor-pointer hover:underline w-[70px]"
                            onClick={() => toggleRoleDropdown(user.id)}
                            style={{ minWidth: "65px", textAlign: "left" }}
                          >
                            {user.roles}
                          </span>
                          <button
                            onClick={() => toggleRoleDropdown(user.id)}
                            className="text-[#5C5C5C] text-[12px] hover:text-black flex items-center"
                            style={{ paddingLeft: "2px" }}
                          >
                            ▼
                          </button>
                        </div>
                      ) : (
                        <span>{user.roles}</span>
                      )}
                      {openRoleDropdownId === user.id && (
                        <div className="absolute left-1/2 transform pl-2 -translate-x-1/2 top-full mt-1 bg-white border border-gray-200 shadow-lg rounded-md z-50 min-w-[160px] max-h-60 overflow-y-auto">
                          {rolesLoading ? (
                            <div className="p-1 text-[#5C5C5C]">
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
                                    role.name,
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
                    {(canView || canEdit || canDelete) && (
                      <td className="px-2  ">
                        <div
                          ref={(el) =>
                            (actionDropdownRefs.current[user.id] = el)
                          }
                          className="relative inline-block"
                        >
                          {(canView || hasFullAccess) && (
                            <button
                              onClick={() => openUserModal(user)}
                              className="text-[#5C5C5C] hover:text-gray-900 dark:text-[#e3e3e3] p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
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
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={canView || canEdit || canDelete ? 5 : 4}
                    className="px-4 py-8 text-center text-[#5C5C5C] dark:text-gray-400"
                  >
                    No active employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="border-t border-[#f1f1f1]">
            {canView && !isLoading && (
              <Pagination
                currentPage={displayCurrentPage}
                totalCount={totalCount}
                pageSize={pageSize}
                totalPages={displayTotalPages}
                isLoading={isLoading}
                onPageChange={(page) => setCurrentPage(page)}
                onPageSizeChange={handlePageSizeChange}
              />
            )}
          </div>
        </div>

        {/* User Detail Modal */}
        {selectedUser && (
          <>
            <div
              className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${isUserModalAnimating ? "opacity-30" : "opacity-0"}`}
            />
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
                              selectedUser?.core?.first_name,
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
                        {(canEdit || hasFullAccess) && (
                          <button
                            onClick={handleEditClick}
                            className="flex items-center text-white bg-[#1763D0] border border-[#1763D0] text-xs py-1 px-3 rounded hover:bg-blue-700"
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
                        )}
                        {(canEdit || canDelete) && (
                          <>
                            {(canDelete || hasFullAccess) && (
                              <button
                                onClick={() =>
                                  confirmDeleteUser(
                                    selectedUser?.core?.employee_id,
                                  )
                                }
                                className="flex items-center gap-1 text-[#F44336] border border-[#F44336] text-xs py-1 px-2 rounded hover:bg-[#f1f1f1]"
                              >
                                <div>
                                  <svg
                                    width="8"
                                    height="8"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="w-3 h-3"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M14.7223 12.7585C14.7426 12.3448 14.4237 11.9929 14.01 11.9726C13.5963 11.9522 13.2444 12.2711 13.2241 12.6848L12.9999 17.2415C12.9796 17.6552 13.2985 18.0071 13.7122 18.0274C14.1259 18.0478 14.4778 17.7289 14.4981 17.3152L14.7223 12.7585Z"
                                      fill="#F44336"
                                    />
                                    <path
                                      d="M9.98802 11.9726C9.5743 11.9929 9.25542 12.3448 9.27577 12.7585L9.49993 17.3152C9.52028 17.7289 9.87216 18.0478 10.2859 18.0274C10.6996 18.0071 11.0185 17.6552 10.9981 17.2415L10.774 12.6848C10.7536 12.2711 10.4017 11.9522 9.98802 11.9726Z"
                                      fill="#F44336"
                                    />
                                    <path
                                      fillRule="evenodd"
                                      clipRule="evenodd"
                                      d="M10.249 2C9.00638 2 7.99902 3.00736 7.99902 4.25V5H5.5C4.25736 5 3.25 6.00736 3.25 7.25C3.25 8.28958 3.95503 9.16449 4.91303 9.42267L5.54076 19.8848C5.61205 21.0729 6.59642 22 7.78672 22H16.2113C17.4016 22 18.386 21.0729 18.4573 19.8848L19.085 9.42267C20.043 9.16449 20.748 8.28958 20.748 7.25C20.748 6.00736 19.7407 5 18.498 5H15.999V4.25C15.999 3.00736 14.9917 2 13.749 2H10.249ZM14.499 5V4.25C14.499 3.83579 14.1632 3.5 13.749 3.5H10.249C9.83481 3.5 9.49902 3.83579 9.49902 4.25V5H14.499ZM5.5 6.5C5.08579 6.5 4.75 6.83579 4.75 7.25C4.75 7.66421 5.08579 8 5.5 8H18.498C18.9123 8 19.248 7.66421 19.248 7.25C19.248 6.83579 18.9123 6.5 18.498 6.5H5.5ZM6.42037 9.5H17.5777L16.96 19.7949C16.9362 20.191 16.6081 20.5 16.2113 20.5H7.78672C7.38995 20.5 7.06183 20.191 7.03807 19.7949L6.42037 9.5Z"
                                      fill="#F44336"
                                    />
                                  </svg>
                                </div>
                                <span> Delete</span>
                              </button>
                            )}
                            {/* {openDropdownId ===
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
                                {(canDelete || hasFullAccess) && (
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
                                )}
                              </div>
                            )} */}
                          </>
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
                            <span className="font-normal text-sm">Email:</span>{" "}
                            <span className="font-normal text-sm text-black">
                              {" "}
                              {selectedUser?.core?.email}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-normal text-sm">Phone:</span>{" "}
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
                            <span className="font-normal text-sm">Gender:</span>{" "}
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
                            <span className="font-normal text-sm">Branch:</span>{" "}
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
                            <span className="font-normal text-sm">Circle:</span>{" "}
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
      </div>
    </div>
  );
};

export default Users;
