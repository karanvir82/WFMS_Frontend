"use client";
import React, { useState, useCallback, memo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

// Define interfaces for component props
interface InputFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  mandatory?: boolean;
}

interface SelectFieldProps {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  mandatory?: boolean;
}

// InputField component
const InputField: React.FC<InputFieldProps> = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  mandatory,
}) => {
  console.log(`Rendering InputField: ${id}`);
  return (
    <div className="form-group">
      <label
        htmlFor={id}
        className=" form-label block text-sm font-normal text-black dark:text-gray-400 mb-0.5"
      >
        {label} {mandatory ? <span className="text-red-500">*</span> : ""}
      </label>
      <input
        type={type}
        id={id}
        key={id}
        value={value}
        onChange={onChange}
        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
        placeholder={`Enter ${label.toLowerCase()}`}
      />
    </div>
  );
};

// SelectField component
const SelectField: React.FC<SelectFieldProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  mandatory,
}) => {
  console.log(`Rendering SelectField: ${id}`);
  return (
    <div className="form-group">
      <label
        htmlFor={id}
        className="form-label block text-sm font-normal text-black dark:text-gray-400 mb-0.5"
      >
        {label} {mandatory ? <span className="text-red-500">*</span> : ""}
      </label>
      <select
        id={id}
        key={id}
        value={value}
        onChange={onChange}
        className={`form-input w-full px-2 py-2 border font-normal border-[#e3e3e3] 
          focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0]
              dark:border-[#e5e5e5] dark:bg-gray-700 text-xs outline-none
              ${!value ? "text-[#b1b1b1]" : "text-black dark:text-gray-100"}`}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

// Updated mandatory fields
const mandatoryFields: Record<number, string[]> = {
  1: ["role_id", "employee_code", "first_name", "last_name", "email", "phone"],
  3: [
    "designation",
    "circle",
    "branch",
    "department",
    "division",
    "date_of_joining",
    "office_address_lat",
    "office_address_long",
  ],
};

// Address fields for validation
const addressFields = [
  "res_no",
  "res_name",
  "road_street",
  "locality_area",
  "city",
  "state",
  "pincode",
];

// Authentication utilities
const refreshAccessToken = async (
  router: ReturnType<typeof useRouter>,
  setError: (msg: string | null) => void,
  session: any
) => {
  try {
    if (!session?.refreshToken) throw new Error("No refresh token available");
    const response = await fetch("http://69.62.85.16:8000/refresh-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });

    if (!response.ok) throw new Error("Failed to refresh token");

    const data = await response.json();
    // Update session with new token (handled by NextAuth callbacks)
    return data.access_token;
  } catch (error) {
    console.error("Error refreshing token:", error);
    setError("Session expired. Please log in again.");
    setTimeout(() => router.push("/"), 2000);
    return null;
  }
};

const fetchWithAuth = async (
  url: string,
  options: RequestInit,
  router: ReturnType<typeof useRouter>,
  setError: (msg: string | null) => void,
  session: any
) => {
  const token = session?.accessToken;
  if (!token) throw new Error("No access token available");

  const headers = { ...options.headers, Authorization: `Bearer ${token}` };
  let response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    const newToken = await refreshAccessToken(router, setError, session);
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      response = await fetch(url, { ...options, headers });
    }
  }

  return response;
};

// Define page components
interface PageProps {
  formData: Record<string, string>;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  mandatoryFields: Record<number, string[]>;
  handleNext: () => void;
  handlePrev: () => void;
  isLoading: boolean;
  setError: (msg: string | null) => void;
  roles: { value: string; label: string }[];
  rolesLoading: boolean;
}
const Page1 = memo(
  ({
    formData,
    handleChange,
    mandatoryFields,
    handleNext,
    isLoading,
    setError,
    roles,
    rolesLoading,
    reportedToOptions,
  }: PageProps & { reportedToOptions: { value: string; label: string }[] }) => {
    const renderCount = useRef(0);
    renderCount.current += 1;
    console.log(`Rendering Page1, count: ${renderCount.current}`);

    const router = useRouter();

    return (
      <div className="form-section">
        <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
          Basic Information
        </h3>
        {rolesLoading && (
          <div className="text-gray-600 dark:text-gray-300">
            Loading roles...
          </div>
        )}
        <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4 mr-3">
          <InputField
            id="first_name"
            label="First Name"
            value={formData.first_name || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[1].includes("first_name")}
          />
          <InputField
            id="middle_name"
            label="Middle Name"
            value={formData.middle_name || ""}
            onChange={handleChange}
          />
          <InputField
            id="last_name"
            label="Last Name"
            value={formData.last_name || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[1].includes("last_name")}
          />
          <InputField
            id="short_name"
            label="Short Name"
            value={formData.short_name || ""}
            onChange={handleChange}
          />
          <InputField
            id="employee_code"
            label="Employee Code"
            value={formData.employee_code || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[1].includes("employee_code")}
          />
          <SelectField
            id="role_id"
            label="Role"
            options={roles}
            value={formData.role_id || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[1].includes("role_id")}
          />
          <InputField
            id="date_of_birth"
            label="Date of Birth"
            type="date"
            value={formData.date_of_birth || ""}
            onChange={handleChange}
          />
          <SelectField
            id="gender"
            label="Gender"
            options={[
              { value: "", label: "Select gender" },
              { value: "Male", label: "Male" },
              { value: "Female", label: "Female" },
              { value: "Other", label: "Other" },
            ]}
            value={formData.gender || ""}
            onChange={handleChange}
          />
          <InputField
            id="phone"
            label="Phone"
            value={formData.phone || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[1].includes("phone")}
          />
          <InputField
            id="email"
            label="E-Mail ID"
            type="email"
            value={formData.email || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[1].includes("email")}
          />
          <SelectField
            id="reported_to"
            label="Reported To"
            options={reportedToOptions}
            value={formData.reported_to || ""}
            onChange={handleChange}
            mandatory={false}
          />
        </div>
        <div className="form-actions  flex justify-end space-x-1 px-3 py-3  dark:border-[#e5ee55]  dark:bg-gray-800">
          <button
            type="button"
            onClick={() => router.push("/admin/users")}
            disabled={isLoading || rolesLoading}
            className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading || rolesLoading}
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    );
  }
);

const Page2 = memo(
  ({
    formData,
    handleChange,
    handleNext,
    handlePrev,
    isLoading,
  }: PageProps) => {
    console.log("Rendering Page2");
    return (
      <div className="form-section">
        <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
          Personal Details
        </h3>
        <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4 mr-3">
          <InputField
            id="fathers_name"
            label="Father's Name"
            value={formData.fathers_name || ""}
            onChange={handleChange}
          />
          <InputField
            id="mothers_name"
            label="Mother's Name"
            value={formData.mothers_name || ""}
            onChange={handleChange}
          />
          <SelectField
            id="marital_status"
            label="Marital Status"
            options={[
              { value: "", label: "Select marital status" },
              { value: "Single", label: "Single" },
              { value: "Married", label: "Married" },
              { value: "Divorced", label: "Divorced" },
              { value: "Widowed", label: "Widowed" },
            ]}
            value={formData.marital_status || ""}
            onChange={handleChange}
          />
          <InputField
            id="spouse_name"
            label="Spouse Name"
            value={formData.spouse_name || ""}
            onChange={handleChange}
          />
          <InputField
            id="alternate_phone"
            label="Alternate Phone"
            value={formData.alternate_phone || ""}
            onChange={handleChange}
          />
          <InputField
            id="pan_no"
            label="PAN"
            value={formData.pan_no || ""}
            onChange={handleChange}
          />
          <InputField
            id="adhar_no"
            label="Aadhar No."
            value={formData.adhar_no || ""}
            onChange={handleChange}
          />
        </div>
        <div className="form-actions  flex justify-end space-x-1 px-3 py-3  dark:border-[#e5ee55]  dark:bg-gray-800">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isLoading}
            className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading}
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    );
  }
);

const Page3 = memo(
  ({
    formData,
    handleChange,
    mandatoryFields,
    handleNext,
    handlePrev,
    isLoading,
    circleOptions,
  }: PageProps & { circleOptions: { value: string; label: string }[] }) => {
    console.log("Rendering Page3");
    return (
      <div className="form-section">
        <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
          Job Details
        </h3>
        <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4 mr-3">
          <InputField
            id="designation"
            label="Designation"
            value={formData.designation || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("designation")}
          />
          <SelectField
            id="circle"
            label="Circle"
            options={circleOptions}
            value={formData.circle || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("circle")}
          />
          <InputField
            id="branch"
            label="Branch"
            value={formData.branch || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("branch")}
          />
          <InputField
            id="department"
            label="Department"
            value={formData.department || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("department")}
          />
          <InputField
            id="division"
            label="Division"
            value={formData.division || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("division")}
          />
          <InputField
            id="date_of_joining"
            label="Date of Joining"
            type="date"
            value={formData.date_of_joining || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("date_of_joining")}
          />
          <InputField
            id="office_address_lat"
            label="Office Address Lat"
            value={formData.office_address_lat || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("office_address_lat")}
          />
          <InputField
            id="office_address_long"
            label="Office Address Long"
            value={formData.office_address_long || ""}
            onChange={handleChange}
            mandatory={mandatoryFields[3].includes("office_address_long")}
          />

          <InputField
            id="date_of_leaving"
            label="Date of Leaving"
            type="date"
            value={formData.date_of_leaving || ""}
            onChange={handleChange}
          />
        </div>
        <div className="form-actions  flex justify-end space-x-1 px-3 py-3  dark:border-[#e5ee55]  dark:bg-gray-800">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isLoading}
            className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading}
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    );
  }
);

const Page4 = memo(
  ({ formData, handleChange, handlePrev, isLoading }: PageProps) => {
    console.log("Rendering Page4");
    return (
      <div className="form-section space-y-3">
        <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
          Address Details
        </h3>
        <div className="address-section">
          <h4 className="text-md font-medium text-black dark:text-gray-300 mb-1">
            Present Address
          </h4>
          <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-3 mr-3">
            {addressFields.map((field) => (
              <InputField
                key={`present_${field}`}
                id={`present_${field}`}
                label={field
                  .replace("_", " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
                value={formData[`present_${field}`] || ""}
                onChange={handleChange}
              />
            ))}
          </div>
        </div>
        <div className="address-section">
          <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-1">
            Permanent Address
          </h4>
          <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-3">
            {addressFields.map((field) => (
              <InputField
                key={`permanent_${field}`}
                id={`permanent_${field}`}
                label={field
                  .replace("_", " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
                value={formData[`permanent_${field}`] || ""}
                onChange={handleChange}
              />
            ))}
          </div>
        </div>
        <div className="form-actions  flex justify-end space-x-1 px-3 py-3  dark:border-[#e5ee55]  dark:bg-gray-800">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isLoading}
            className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    );
  }
);

const EmployeeInput: React.FC = () => {
  const renderCount = useRef(0);
  renderCount.current += 1;
  console.log(`Rendering EmployeeInput, count: ${renderCount.current}`);

  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [roles, setRoles] = useState<{ value: string; label: string }[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [reportedToOptions, setReportedToOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [reportedToLoading, setReportedToLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [allRolesFetched, setAllRolesFetched] = useState(false);
  const [circleOptions, setCircleOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [circleLoading, setCircleLoading] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      if (allRolesFetched || rolesLoading || sessionStatus !== "authenticated")
        return;

      try {
        setRolesLoading(true);
        const response = await fetchWithAuth(
          `http://69.62.85.16:8000/roles/get-roles?page=${currentPage}&page_size=10`,
          {
            headers: { "Content-Type": "application/json" },
          },
          router,
          setError,
          session
        );

        let responseData;
        try {
          responseData = await response.json();
        } catch (jsonError) {
          console.error("Error parsing JSON response:", jsonError);
          throw new Error("Invalid response from server");
        }

        console.log("Roles API Response:", {
          status: response.status,
          ok: response.ok,
          data: responseData,
        });

        if (!response.ok) {
          const errorMessage = responseData?.message || "Failed to fetch roles";
          throw new Error(errorMessage);
        }

        const fetchedRoles = responseData?.data?.roles || [];
        const activeRoles = fetchedRoles
          .filter((role: any) => role.is_active === 1)
          .map((role: any) => ({
            value: role.id.toString(),
            label: role.role_name,
          }));

        setRoles((prev) => [...prev, ...activeRoles]);
        setTotalPages(responseData?.data?.total_pages || 1);

        if (currentPage >= (responseData?.data?.total_pages || 1)) {
          setAllRolesFetched(true);
        } else {
          setCurrentPage((prev) => prev + 1);
        }
      } catch (error: any) {
        console.error("Error fetching roles:", {
          message: error.message,
          stack: error.stack,
        });
        setError(error.message || "Failed to fetch roles. Please try again.");
      } finally {
        setRolesLoading(false);
      }
    };

    fetchRoles();
  }, [router, currentPage, allRolesFetched, rolesLoading, sessionStatus]);

  useEffect(() => {
    const fetchReportedToOptions = async () => {
      try {
        setReportedToLoading(true);
        const response = await fetchWithAuth(
          "http://69.62.85.16:8000/employee/management/emp",
          {
            headers: { "Content-Type": "application/json" },
          },
          router,
          setError,
          session
        );

        const responseData = await response.json();
        if (!response.ok) {
          throw new Error(
            responseData?.message || "Failed to fetch reported-to options"
          );
        }

        const options =
          responseData?.data?.map((employee: any) => ({
            value: employee.id.toString(),
            label: `${employee.name} (${employee.code})`,
          })) || [];

        setReportedToOptions(options);
      } catch (error: any) {
        console.error("Error fetching reported-to options:", error.message);
        setError(error.message || "Failed to fetch reported-to options.");
      } finally {
        setReportedToLoading(false);
      }
    };

    fetchReportedToOptions();
  }, [router, session]);

  useEffect(() => {
    const fetchCircles = async () => {
      try {
        setCircleLoading(true);
        const response = await fetchWithAuth(
          "http://69.62.85.16:8000/circle/all",
          {
            headers: { "Content-Type": "application/json" },
          },
          router,
          setError,
          session
        );

        const responseData = await response.json();
        if (!response.ok) {
          throw new Error(responseData?.message || "Failed to fetch circles");
        }

        const options =
          responseData?.data?.circles?.map((circle: any) => ({
            value: circle.code,
            label: `${circle.code} (${circle.name})`,
          })) || [];

        setCircleOptions(options);
      } catch (error: any) {
        console.error("Error fetching circles:", error.message);
        setError(error.message || "Failed to fetch circles.");
      } finally {
        setCircleLoading(false);
      }
    };

    fetchCircles();
  }, [router, session]);

  const validatePage = useCallback(
    (page: number): string[] => {
      let missingFields: string[] = [];

      if (mandatoryFields[page]) {
        missingFields = mandatoryFields[page].filter(
          (field) => !formData[field] || formData[field].trim() === ""
        );
      }

      if (page === 4) {
        ["present", "permanent"].forEach((type) => {
          const anyFieldFilled = addressFields.some((field) =>
            formData[`${type}_${field}`]?.trim()
          );
          if (anyFieldFilled) {
            const missingAddressFields = addressFields.filter(
              (field) => !formData[`${type}_${field}`]?.trim()
            );
            missingFields = [
              ...missingFields,
              ...missingAddressFields.map((field) => `${type}_${field}`),
            ];
          }
        });
      }

      return missingFields;
    },
    [formData]
  );

  const validateAllPages = useCallback((): string[] => {
    let missingFields: string[] = [];
    for (const page of Object.keys(mandatoryFields).map(Number)) {
      missingFields = [...missingFields, ...validatePage(page)];
    }
    missingFields = [...missingFields, ...validatePage(4)];
    return missingFields;
  }, [validatePage]);

  const handleNext = useCallback(() => {
    const missingFields = validatePage(step);
    if (missingFields.length > 0) {
      setError(
        `Please fill in all mandatory fields: ${missingFields.join(", ")}`
      );
      return;
    }
    setError(null);
    setStep((prev) => prev + 1);
  }, [step, validatePage]);

  const handlePrev = useCallback(() => {
    const missingFields = validatePage(step);
    if (missingFields.length > 0) {
      setError(
        `Please fill in all mandatory fields: ${missingFields.join(", ")}`
      );
      return;
    }
    setError(null);
    setStep((prev) => prev - 1);
  }, [step, validatePage]);

  const handlePageClick = useCallback(
    (page: number) => {
      const missingFields = validatePage(step);
      if (missingFields.length > 0) {
        setError(
          `Please fill in all mandatory fields: ${missingFields.join(", ")}`
        );
        return;
      }
      setError(null);
      setStep(page);
    },
    [step, validatePage]
  );

  const handleChangeRef = useRef(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      e.stopPropagation();
      e.preventDefault();
      console.log(`handleChange: ${e.target.id} = ${e.target.value}`);
      setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    }
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      handleChangeRef.current(e);
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    if (sessionStatus !== "authenticated") {
      setError("Please log in to submit the form.");
      setIsLoading(false);
      return;
    }

    const missingFields = validateAllPages();
    if (missingFields.length > 0) {
      setError(
        `Please fill in all mandatory fields: ${missingFields.join(", ")}`
      );
      setIsLoading(false);
      return;
    }

    const addresses = ["present", "permanent"].reduce((acc, type) => {
      const anyFieldFilled = addressFields.some((field) =>
        formData[`${type}_${field}`]?.trim()
      );
      if (anyFieldFilled) {
        acc.push({
          type,
          res_no: formData[`${type}_res_no`] || "",
          res_name: formData[`${type}_res_name`] || "",
          road_street: formData[`${type}_road_street`] || "",
          locality_area: formData[`${type}_locality_area`] || "",
          city: formData[`${type}_city`] || "",
          state: formData[`${type}_state`] || "",
          pincode: parseInt(formData[`${type}_pincode`]) || 0,
        });
      }
      return acc;
    }, [] as any[]);
    const finalAddresses = addresses.length > 0 ? addresses : null;

    const requestBody = {
      role_id: parseInt(formData.role_id) || 0,
      core: {
        email: formData.email || "",
        employee_code: formData.employee_code || "",
        first_name: formData.first_name || "",
        middle_name: formData.middle_name || "",
        last_name: formData.last_name || "",
        short_name: formData.short_name || "",
        phone: "+91" + formData.phone || "",
        date_of_birth: formData.date_of_birth || "",
        gender: formData.gender || "",
      },
      job_details: {
        circle: formData.circle || "",
        designation: formData.designation || "",
        department: formData.department || "",
        branch: formData.branch || "",
        division: formData.division || "",
        date_of_joining: formData.date_of_joining || "",
        date_of_leaving: formData.date_of_leaving || "",
        reporting_manager: parseInt(formData.reported_to) || 0, // Added reporting_manager
      },
      emp_details: {
        fathers_name: formData.fathers_name || "",
        mothers_name: formData.mothers_name || "",
        marital_status: formData.marital_status || "",
        spouse_name: formData.spouse_name || "",
        alternate_phone: formData.alternate_phone
          ? "+91" + formData.alternate_phone
          : "",
        pan_no: formData.pan_no || "",
        adhar_no: formData.adhar_no || "",
      },
      official_location: {
        latitude: parseFloat(formData.office_address_lat) || 0,
        longitude: parseFloat(formData.office_address_long) || 0,
      },
      addresses: finalAddresses,
    };

    try {
      const response = await fetchWithAuth(
        "http://69.62.85.16:8000/employee/manual",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        },
        router,
        setError,
        session
      );

      if (response.ok) {
        const result = await response.json();
        if (result.code === 200) {
          setSuccess(result.message || "Employee created successfully!");
          setFormData({});
          setStep(1);
          router.push("/admin/users");
        } else {
          setError(
            result.message ||
              "Failed to create employee. Please check your inputs."
          );
        }
      } else {
        const result = await response.json();
        if (response.status === 422) {
          const errors = result.detail
            .map((err: any) => `${err.loc.join(" -> ")}: ${err.msg}`)
            .join(", ");
          setError(`Validation error: ${errors}`);
        } else if (response.status === 401) {
          setError("Unauthorized: Invalid or missing token.");
        } else {
          setError(
            result.message || "Failed to submit form. Please check your inputs."
          );
        }
      }
    } catch (err) {
      setError("Server is down. We are working on it, please try again later.");
      console.error("Error submitting form:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (sessionStatus !== "authenticated") {
      setError("Please log in to upload a file.");
      return;
    }

    const file = e.target.files?.[0];
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setError(null);
    setSuccess(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetchWithAuth(
        "http://69.62.85.16:8000/employee/bulk",
        {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData,
        },
        router,
        setError,
        session
      );

      const result = await response.json();

      if (response.ok) {
        setSuccess(result.message || "Bulk upload successful!");
        e.target.value = "";
      } else {
        setError(
          result.message ||
            "Failed to upload file. Please check the file format."
        );
      }
    } catch (err) {
      setError("An error occurred while uploading the file.");
    } finally {
      setIsLoading(false);
    }
  };

  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-800">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-800">
        <p className="text-gray-600 dark:text-gray-300">
          Please log in to add an employee.
        </p>
      </div>
    );
  }

  return (
    <div className="flex relative">
      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          <div className="flex items-center space-x-1 text-xl font-medium text-gray-900 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300">
            Add Employee
          </div>
          {step === 1 && (
            <label className="flex items-center cursor-pointer">
              <span className="mr-1 pl-2 pr-1.5 py-0.5 bg-[#FAFAFA] border border-[#E3e3e3] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-[#e3e3e3] hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-xs gap-1">
                Bulk Upload
              </span>
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleBulkUpload}
                className="hidden"
                disabled={isLoading}
              />
            </label>
          )}
        </div>
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md flex justify-between">
            {error}
            <button
              onClick={() => setError(null)}
              className="text-blue-600 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
            {success}
          </div>
        )}
        <form
          className="form-content space-y-6"
          onSubmit={handleSubmit}
          onKeyDown={(e) => console.log(`Form keydown: ${e.key}`)}
        >
          {step === 1 && (
            <Page1
              formData={formData}
              handleChange={handleChange}
              mandatoryFields={mandatoryFields}
              handleNext={handleNext}
              handlePrev={() => {}}
              isLoading={isLoading}
              setError={setError}
              roles={roles}
              rolesLoading={rolesLoading}
              reportedToOptions={reportedToOptions}
            />
          )}
          {step === 2 && (
            <Page2
              formData={formData}
              handleChange={handleChange}
              mandatoryFields={mandatoryFields}
              handleNext={handleNext}
              handlePrev={handlePrev}
              isLoading={isLoading}
              setError={setError}
              roles={roles}
              rolesLoading={rolesLoading}
            />
          )}
          {step === 3 && (
            <Page3
              formData={formData}
              handleChange={handleChange}
              mandatoryFields={mandatoryFields}
              handleNext={handleNext}
              handlePrev={handlePrev}
              isLoading={isLoading}
              setError={setError}
              roles={roles}
              rolesLoading={rolesLoading}
              circleOptions={circleOptions}
            />
          )}
          {step === 4 && (
            <Page4
              formData={formData}
              handleChange={handleChange}
              mandatoryFields={mandatoryFields}
              handlePrev={handlePrev}
              handleNext={() => {}}
              isLoading={isLoading}
              setError={setError}
              roles={roles}
              rolesLoading={rolesLoading}
            />
          )}
        </form>
      </div>
      <div className="  mt-[-4px] sidebar w-64 top-0 bg-gray-100 dark:bg-gray-700 py-2 px-4 rounded-r-md ">
        <h3 className="text-lg font-medium text-black dark:text-gray-100 mb-2">
          Sections
        </h3>
        <ul className="space-y-2 font-normal text-sm ">
          {[
            "Basic Information",
            "Personal Details",
            "Job Details",
            "Address Details",
          ].map((pageName, index) => (
            <li key={index} className="border rounded-md">
              <button
                onClick={() => handlePageClick(index + 1)}
                disabled={isLoading}
                className={`w-full text-left px-2 py-1 border rounded-md  ${
                  step === index + 1
                    ? "bg-[#1763D0] text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
                } disabled:bg-gray-400 disabled:text-gray-600 `}
              >
                {pageName}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default memo(EmployeeInput);
