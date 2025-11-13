"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useReportedTo, useUpdateEmployeeManual } from "@/hooks/useUser";
import { useCircle } from "@/hooks/useCircle";
import { useRole } from "@/hooks/useRole";
import { useAuthSession } from "@/hooks/useAuthSession";

interface User {
  id: number;
  name: string;
  email: string;
  circle: string;
  designation: string;
  roles: string;
  employee_code: string;
  phone: string;
  short_name: string;
  date_of_birth: string;
  gender: string;
  employeeAddresses: Array<{
    address_type: string;
    res_no: string;
    res_name: string;
    road_street: string;
    locality_area: string;
    city: string;
    state: string;
    pincode: string;
  }>;
  employeeJobDetail: {
    designation: string;
    circle: string;
    branch: string;
    department: string;
    division: string;
    date_of_joining: string;
    date_of_leaving?: string;
    reported_to?: string;
  };
  official_location?: {
    latitude: string;
    longitude: string;
  };
}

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

const InputField: React.FC<InputFieldProps> = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  mandatory,
}) => {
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
        value={value}
        onChange={onChange}
        className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
        placeholder={`Enter ${label.toLowerCase()}`}
      />
    </div>
  );
};

const SelectField: React.FC<SelectFieldProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  mandatory,
}) => {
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
        value={value}
        onChange={onChange}
        className={`form-input w-full px-2 py-2 border font-normal border-[#e3e3e3] 
          focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0]
              dark:border-[#e5e5e5] dark:bg-gray-700 text-xs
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

const mandatoryFields: Record<number, string[]> = {
  1: [
    "role_id",
    "employee_code",
    "first_name",
    "last_name",
    "email_id",
    "phone",
  ],
  2: [],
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
  4: [],
};

interface EditEmployeeModalProps {
  user: User;
  onClose: () => void;
  onUserUpdated: () => void;
}

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({
  user,
  onClose,
  onUserUpdated,
}) => {
  const router = useRouter();
    const { token, userInfo, status: sessionStatus } = useAuthSession();

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize formData with user data
  useEffect(() => {
    const permanentAddress = user.employeeAddresses.find(
      (addr) => addr.address_type.toLowerCase() === "permanent"
    ) || {
      res_no: "",
      res_name: "",
      road_street: "",
      locality_area: "",
      city: "",
      state: "",
      pincode: "",
    };
    const [firstName, ...rest] = user.name.split(" ");
    const middleName = rest.slice(0, -1).join(" ");
    const lastName = rest[rest.length - 1] || "";
    setFormData({
      employee_code: user.employee_code || "",
      first_name: firstName || "",
      middle_name: middleName || "",
      last_name: lastName || "",
      email_id: user.email || "",
      phone: user.phone || "",
      date_of_birth: user.date_of_birth || "",
      gender: user.gender || "",
      short_name: user.short_name || "",
      fathers_name: "",
      mothers_name: "",
      marital_status: "",
      spouse_name: "",
      alternate_phone: "",
      pan_no: "",
      adhar_no: "",
      office_address_lat: user.official_location?.latitude || "",
      office_address_long: user.official_location?.longitude || "",
      designation: user.employeeJobDetail.designation || "",
      department: user.employeeJobDetail.department || "",
      reporting_manager: user.employeeJobDetail?.reported_to?.toString() || "",
      branch: user.employeeJobDetail.branch || "",
      division: user.employeeJobDetail.division || "",
      date_of_joining: user.employeeJobDetail.date_of_joining || "",
      date_of_leaving: user.employeeJobDetail.date_of_leaving || "",
      circle: user.employeeJobDetail.circle || "",
      res_no: permanentAddress.res_no || "",
      res_name: permanentAddress.res_name || "",
      road_street: permanentAddress.road_street || "",
      locality_area: permanentAddress.locality_area || "",
      city: permanentAddress.city || "",
      state: permanentAddress.state || "",
      pincode: permanentAddress.pincode || "",
    });
  }, [user]);

  const {
    data: circleData,
    isLoading: isLoadingCircle,
    error: circleError,
  } = useCircle(
    {
      fetchAll: true,
    },
    {
      onError: (err) => {
        console.error("Error fetching circles:", err);
        setError(err.message);
      },
      onSuccess: (res) => {
        console.log("Fetched circles:", res);
      },
    }
  );

  const {
    data,
    isLoading: isLoadingRole,
    error: queryError,
  } = useRole(
    {
      fetchAll: true,
      isActive: 1,
    },
    {
      onError: (err) => {
        console.error("Error fetching roles:", err);
        setError(err.message);
      },
    }
  );

  //  Compute activeRoles memoized — re-calculates only when `data` changes
  const roles = useMemo(() => {
    if (!data?.data?.roles) return [];

    return data.data.roles
      .filter((role: any) => role.is_active === 1)
      .map((role: any) => ({
        value: role.id.toString(),
        label: role.role_name,
      }));
  }, [data]);

  const circleOptions = useMemo(() => {
    if (!circleData?.data?.circles) return [];

    return circleData.data.circles.map((circle: any) => ({
      value: circle.code,
      label: `${circle.code} (${circle.name})`,
    }));
  }, [circleData]);
  const {
    data: reportedData,
    isLoading: reportedToLoading,
    error: reportingError,
  } = useReportedTo(sessionStatus === "authenticated", {
    onError: (err) => setError(err.message),
  });

  // 🟦 Memoized reported-to options
  const reportedToOptions = useMemo(() => {
    if (!reportedData?.data) return [];
    return reportedData.data.map((employee: any) => ({
      value: employee.id.toString(),
      label: `${employee.name} (${employee.code})`,
    }));
  }, [reportedData]);

  const refreshAccessToken = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) throw new Error("No refresh token available");
      const response = await fetch("http://31.97.62.78:8000//refresh-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) throw new Error("Failed to refresh token");
      const data = await response.json();
      localStorage.setItem("access_token", data.access_token);
      return data.access_token;
    } catch (error) {
      console.error("Error refreshing token:", error);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setError("Session expired. Please log in again.");
      setTimeout(() => router.push("/"), 2000);
      return null;
    }
  };

  const validateForm = useCallback(() => {
    let missingFields: string[] = [];

    // Validate always-mandatory fields
    for (const page of Object.keys(mandatoryFields).map(Number)) {
      const pageMissing = mandatoryFields[page].filter(
        (field) => !formData[field] || formData[field].trim() === ""
      );
      missingFields = [...missingFields, ...pageMissing];
    }

    return missingFields;
  }, [formData]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      e.stopPropagation();
      e.preventDefault();
      const { id, value, type } = e.target;
      // Convert number fields to number type
      const numberFields = [
        "role_id",
        "reported_to",
        "office_address_lat",
        "office_address_long",
        "pincode",
        "reporting_manager",
        "latitude",
        "longitude",
      ];
      setFormData((prev) => ({
        ...prev,
        [id]: numberFields.includes(id)
          ? value === ""
            ? ""
            : String(Number(value))
          : value,
      }));
    },
    []
  );

  const { mutateAsync: updateEmployee } = useUpdateEmployeeManual({
    onSuccess: (data) => {
      setSuccess(data.message || "Employee updated successfully!");
      onUserUpdated();
    },
    onError: () => {
      setError("Failed to update employee.");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const missingFields = validateForm();
    if (missingFields.length > 0) {
      setError(
        `Please fill in all mandatory fields: ${missingFields.join(", ")}`
      );

      return;
    }

    const requestBody = {
      core: {
        employee_code: formData.employee_code || "",
        email: formData.email_id || "",
        first_name: formData.first_name || "",
        middle_name: formData.middle_name || "",
        last_name: formData.last_name || "",
        short_name: formData.short_name || "",
        phone: formData.phone || "",
        date_of_birth: formData.date_of_birth || "",
        gender: formData.gender || "",
      },
      emp_details: {
        fathers_name: formData.fathers_name || "",
        mothers_name: formData.mothers_name || "",
        marital_status: formData.marital_status || "Single",
        spouse_name: formData.spouse_name || "",
        alternate_phone: formData.alternate_phone || "",
        pan_no: formData.pan_no || "",
        adhar_no: formData.adhar_no || "",
      },
      addresses: [
        {
          type: "permanent",
          res_no: formData.res_no || "",
          res_name: formData.res_name || "",
          road_street: formData.road_street || "",
          locality_area: formData.locality_area || "",
          city: formData.city || "",
          state: formData.state || "",
          pincode: Number(formData.pincode) || 0,
        },
      ],
      job_details: {
        designation: formData.designation || "",
        circle: formData.circle || "",
        branch: formData.branch || "",
        department: formData.department || "",
        division: formData.division || "",
        date_of_joining: formData.date_of_joining || "-",
        date_of_leaving: formData.date_of_leaving || "",
        reporting_manager: Number(formData.reporting_manager) || 0,
        // Remove these as they're in official_location
        // office_address_lat: formData.office_address_lat || 0,
        // office_address_long: formData.office_address_long || 0,
      },
      role_id: Number(formData.role_id) || 0,
      official_location: {
        latitude: Number(formData.office_address_lat) || 0,
        longitude: Number(formData.office_address_long) || 0,
      },
    };

    // Use React Query mutation instead of fetch
    try {
      await updateEmployee({
        employeeId: user.id,
        body: requestBody,
      });
    } catch (err) {
      console.error("Update error in handleSubmit:", err);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-800 w-full max-w-2xl  shadow border border-gray-200 relative z-50 overflow-y-auto mt-18 max-h-[90vh]">
        <div className="flex justify-between items-center  border-b px-3 py-3">
          <h2 className="text-md font-medium text-black ">Edit Employee</h2>
          <button
            onClick={onClose}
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
        <form className="px-3 py-2 space-y-3" onSubmit={handleSubmit}>
          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 bg-green-100 text-green-700 rounded-md">
              {success}
            </div>
          )}

          {/* Basic Information */}
          <div className="form-section">
            <h3 className="section-title text-[16px] mt-[-4px] font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InputField
                id="employee_code"
                label="Employee Code"
                value={formData.employee_code || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[1].includes("employee_code")}
              />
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
                mandatory={false}
              />
              <InputField
                id="last_name"
                label="Last Name"
                value={formData.last_name || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[1].includes("last_name")}
              />
              <InputField
                id="role_id"
                label="Role"
                value={formData.role_id || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[1].includes("role_id")}
              />
              <InputField
                id="email_id"
                label="E-Mail ID"
                type="email"
                value={formData.email_id || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[1].includes("email_id")}
              />
              <InputField
                id="phone"
                label="Phone"
                value={formData.phone || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[1].includes("phone")}
              />
              <SelectField
                id="reporting_manager"
                label="Reported To"
                options={reportedToOptions}
                value={formData.reporting_manager || ""}
                onChange={handleChange}
                mandatory={true}
              />
              <InputField
                id="date_of_birth"
                label="Date of Birth"
                type="date"
                value={formData.date_of_birth || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <SelectField
                id="gender"
                label="Gender"
                options={[
                  { value: "", label: "Select gender" },
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                  { value: "other", label: "Other" },
                ]}
                value={formData.gender || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="short_name"
                label="Short Name"
                value={formData.short_name || ""}
                onChange={handleChange}
                mandatory={false}
              />
            </div>
          </div>

          {/* Personal Details */}
          <div className="form-section">
            <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
              Personal Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                id="fathers_name"
                label="Father's Name"
                value={formData.fathers_name || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="mothers_name"
                label="Mother's Name"
                value={formData.mothers_name || ""}
                onChange={handleChange}
                mandatory={false}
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
                mandatory={false}
              />
              <InputField
                id="spouse_name"
                label="Spouse Name"
                value={formData.spouse_name || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="alternate_phone"
                label="Alternate Phone"
                value={formData.alternate_phone || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="pan_no"
                label="PAN"
                value={formData.pan_no || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="adhar_no"
                label="Aadhar No."
                value={formData.adhar_no || ""}
                onChange={handleChange}
                mandatory={false}
              />
            </div>
          </div>

          {/* Job Details */}
          <div className="form-section">
            <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
              Job Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                id="designation"
                label="Designation"
                value={formData.designation || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[3].includes("designation")}
              />

              <InputField
                id="department"
                label="Department"
                value={formData.department || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[3].includes("department")}
              />
              <InputField
                id="branch"
                label="Branch"
                value={formData.branch || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[3].includes("branch")}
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
                value={formData.date_of_leaving || "null"}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="circle"
                label="Circle"
                value={formData.circle || ""}
                onChange={handleChange}
                mandatory={mandatoryFields[3].includes("circle")}
              />
            </div>
          </div>

          {/* Address Details */}
          <div className="form-section">
            <h3 className="section-title text-md  font-medium text-[#1763D0] dark:text-[#1763D0] mb-1">
              Address Details
            </h3>
            <h4 className="text-[14px] font-md text-gray-900 dark:text-gray-300 mb-1">
              Permanent Address
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                id="res_no"
                label="Res. No."
                value={formData.res_no || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="res_name"
                label="Res. Name"
                value={formData.res_name || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="road_street"
                label="Road/Street"
                value={formData.road_street || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="locality_area"
                label="Locality/Area"
                value={formData.locality_area || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="city"
                label="City"
                value={formData.city || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="state"
                label="State"
                value={formData.state || ""}
                onChange={handleChange}
                mandatory={false}
              />
              <InputField
                id="pincode"
                label="Pincode"
                value={formData.pincode || ""}
                onChange={handleChange}
                mandatory={false}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "Updating..." : "Update Employee"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-[#e5e5e5] border border-[#e3e3e3] dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployeeModal;
