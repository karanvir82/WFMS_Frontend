"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useReportedTo, useUpdateEmployeeManual } from "@/hooks/useUser";
import { useCircle } from "@/hooks/useCircle";
import { useSession } from "next-auth/react";
import { useRole } from "@/hooks/useRole";
import { Employee } from "@/types/user";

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

// components/ErrorModal.tsx
interface ErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  type?: "error" | "warning" | "success";
}

export const ErrorModal: React.FC<ErrorModalProps> = ({
  isOpen,
  onClose,
  title = "Error",
  message,
  type = "error",
}) => {
  if (!isOpen) return null;

  const getStyles = () => {
    switch (type) {
      case "success":
        return {
          textColor: "text-green-800",
          buttonColor: "bg-green-100 hover:bg-green-200 text-green-800",
        };
      case "warning":
        return {
          textColor: "text-yellow-800",
          buttonColor: "bg-yellow-100 hover:bg-yellow-200 text-yellow-800",
        };
      default: // error
        return {
          textColor: "text-red-800",
          buttonColor: "bg-red-100 hover:bg-red-200 text-red-800",
        };
    }
  };

  const styles = getStyles();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
      <div
        className={`bg-white text-black border rounded-lg shadow-lg w-full max-w-md mx-2`}
      >
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-lg font-semibold `}>{title}</h3>
            <button
              onClick={onClose}
              className={`p-1 rounded-full transition-colors`}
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
          <p className="text-black">{message}</p>
          <div className="flex justify-end mt-3">
            <button
              onClick={onClose}
              className={`px-4 py-1 rounded-md ${styles.buttonColor} font-medium transition-colors`}
            >
              OK
            </button>
          </div>
        </div>
      </div>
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
  1: ["employee_code", "first_name", "last_name", "email_id", "phone"],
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
  user: Employee;
  onClose: () => void;
  onUserUpdated: () => void;
  onCloseUserModal?: () => void;
}

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({
  user,
  onClose,
  onUserUpdated,
  onCloseUserModal,
}) => {
  const router = useRouter();
  // Add this with your other state declarations
  const [allAddresses, setAllAddresses] = useState<Record<string, any>>({});
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { data: session, status: sessionStatus } = useSession();
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  // Add this with your other state declarations
  const [selectedAddressType, setSelectedAddressType] = useState<string>("");
  // Initialize formData with user data
  const typeOption = [
    { value: "", label: "Select Type" },
    { value: "present", label: "Present" },
    { value: "permanent", label: "Permanent" },
  ];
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

  const validateForm = useCallback(() => {
    let missingFields: string[] = [];

    // Define address fields that should NOT be mandatory
    const addressFields = [
      "res_no",
      "res_name",
      "road_street",
      "locality_area",
      "city",
      "state",
      "pincode",
      "type",
    ];

    // Validate always-mandatory fields (excluding address fields)
    for (const page of Object.keys(mandatoryFields).map(Number)) {
      const pageMissing = mandatoryFields[page].filter(
        (field) =>
          !addressFields.includes(field) && // Skip address fields
          (!formData[field] || formData[field].trim() === "")
      );
      missingFields = [...missingFields, ...pageMissing];
    }

    return missingFields;
  }, [formData]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      e.stopPropagation();
      e.preventDefault();
      const { id, value } = e.target;

      // When changing address type → clear all address fields
      if (id === "type") {
        setFormData((prev) => ({
          ...prev,
          type: value,
          res_no: "",
          res_name: "",
          road_street: "",
          locality_area: "",
          city: "",
          state: "",
          pincode: "",
        }));
        return;
      }

      const numberFields = [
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
        [id]: numberFields.includes(id) ? (value === "" ? "" : value) : value,
      }));
    },
    []
  );

  const { mutateAsync: updateEmployee } = useUpdateEmployeeManual({
    onSuccess: (data) => {
      if (data?.code === 200) {
        setSuccess(data.message || "Employee updated successfully!");
        setShowSuccessModal(true); // Show success modal

        setIsLoading(false);
        // REMOVE THESE LINES - let the auto-close effect handle it
        onClose();
        onCloseUserModal?.();
      } else {
        setError(
          data?.message ||
            "Failed to update employee. Please check all required fields."
        );
        setShowErrorModal(true);
        setIsLoading(false);
      }
    },
    onError: (error: any) => {
      setError(error?.message || "Failed to update employee.");
      setShowErrorModal(true);
      setIsLoading(false);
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
      setShowErrorModal(true);
      return;
    }

    // Create addresses array - send null for ALL addresses when no type is selected
    const addressesToSend =
      formData.type && formData.type !== ""
        ? [
            {
              type: formData.type,
              res_no: formData.res_no || null,
              res_name: formData.res_name || null,
              road_street: formData.road_street || null,
              locality_area: formData.locality_area || null,
              city: formData.city || null,
              state: formData.state || null,
              pincode: formData.pincode ? Number(formData.pincode) : null,
            },
          ]
        : []; // ✅ Send an empty array if type is not selected

    const requestBody = {
      core: {
        employee_code: formData?.employee_code || "",
        email: formData?.email_id || "",
        first_name: formData?.first_name || "",
        middle_name: formData?.middle_name || "",
        last_name: formData?.last_name || "",
        short_name: formData?.short_name || "",
        phone: formData?.phone || "",
        date_of_birth: formData?.date_of_birth || "",
        gender: formData?.gender || "",
      },
      emp_details: {
        fathers_name: formData?.fathers_name || "",
        mothers_name: formData?.mothers_name || "",
        marital_status: formData?.marital_status || "Single",
        spouse_name: formData?.spouse_name || "",
        alternate_phone: formData?.alternate_phone || "",
        pan_no: formData?.pan_no || "",
        adhar_no: formData?.adhar_no || "",
      },
      addresses: addressesToSend, // This will be null if no type selected
      job_details: {
        designation: formData?.designation || "",
        circle: formData?.circle || "",
        branch: formData?.branch || "",
        department: formData?.department || "",
        division: formData?.division || "",
        date_of_joining: formData?.date_of_joining || "-",
        date_of_leaving: formData?.date_of_leaving || "",
        reporting_manager: formData?.reporting_manager
          ? Number(formData?.reporting_manager)
          : 0,
      },
      role_id: Number(formData?.roles) || 0,
      official_location: {
        latitude: formData.office_address_lat
          ? parseFloat(formData.office_address_lat)
          : 0,
        longitude: formData.office_address_long
          ? parseFloat(formData.office_address_long)
          : 0,
      },
    };

    console.log("Sending update request:", requestBody);

    try {
      setIsLoading(true);
      await updateEmployee({
        employeeId: user.core.employee_id,
        body: requestBody,
      });
    } catch (err) {
      console.error("Update error in handleSubmit:", err);
      setIsLoading(false);
    }
  };
  // Handle success modal close
  // const handleSuccessClose = () => {
  //   setShowSuccessModal(false);
  //   onClose(); // Close edit modal first

  //   // Small delay to ensure edit modal is closed before closing user modal
  //   setTimeout(() => {
  //     if (onCloseUserModal) {
  //       onCloseUserModal();
  //     }
  //   }, 100);
  // };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    onClose?.();
    setTimeout(() => {
      onCloseUserModal?.();
      onUserUpdated(); // ✅ move here
    }, 100);
  };

  // // Add auto-close for success modal
  // useEffect(() => {
  //   if (showSuccessModal) {
  //     const timer = setTimeout(() => {
  //       setShowSuccessModal(false);

  //       // delay closing edit modal slightly to avoid instant unmount flicker
  //       setTimeout(() => {
  //         onClose();
  //         onCloseUserModal?.();
  //       }, 200);
  //     }, 2000);

  //     return () => clearTimeout(timer);
  //   }
  // }, [showSuccessModal]);

  // Add auto-close for error modal (optional)
  useEffect(() => {
    if (showErrorModal) {
      const timer = setTimeout(() => {
        handleErrorClose();
      }, 5000); // Close after 5 seconds

      return () => clearTimeout(timer);
    }
  }, [showErrorModal]);

  // Handle error modal close
  const handleErrorClose = () => {
    setShowErrorModal(false);
  };
  // In your useEffect where you initialize formData
  // In your useEffect where you initialize formData
  // Update useEffect to store all addresses
  // Update useEffect to store all addresses
  useEffect(() => {
    // Get the first address or default to empty
    const firstAddress = user.addresses?.[0] || {
      type: "",
      res_no: "",
      res_name: "",
      road_street: "",
      locality_area: "",
      city: "",
      state: "",
      pincode: "",
    };

    setFormData({
      // All the other fields
      employee_code: user?.core?.employee_code || "",
      first_name: user?.core?.first_name || "",
      middle_name: user?.core?.middle_name || "",
      last_name: user?.core?.last_name || "",
      email_id: user?.core?.email || "",
      phone: user?.core?.phone || "",
      date_of_birth: user?.core?.dob || "",
      gender: user?.core?.gender || "",
      short_name: user?.core?.short_name || "",
      fathers_name: user?.emp_details?.fathers_name || "",
      mothers_name: user?.emp_details?.mothers_name || "",
      marital_status: user?.emp_details?.marital_status || "",
      spouse_name: user?.emp_details?.spouse_name || "",
      alternate_phone: user?.emp_details?.alternate_phone || "",
      pan_no: user?.emp_details?.pan_no || "",
      adhar_no: user?.emp_details?.adhar_no || "",
      office_address_lat: user?.official_location?.latitude?.toString() || "",
      office_address_long: user?.official_location?.longitude?.toString() || "",
      designation: user?.job_details?.designation || "",
      department: user?.job_details?.department || "",
      reporting_manager: user?.reported_to?.id?.toString() || "",
      branch: user?.job_details?.branch || "",
      division: user?.job_details?.division || "",
      date_of_joining: user?.job_details?.date_of_joining || "",
      date_of_leaving: user?.job_details?.date_of_leaving || "",
      circle: user?.job_details?.circle || "",
      roles: user?.core?.role?.toString() || "",

      // Address fields - only one address
      type: firstAddress?.type || "",
      res_no: firstAddress?.res_no || "",
      res_name: firstAddress?.res_name || "",
      road_street: firstAddress?.road_street || "",
      locality_area: firstAddress?.locality_area || "",
      city: firstAddress?.city || "",
      state: firstAddress?.state || "",
      pincode: firstAddress?.pincode || "",
    });
  }, [user]); // Remove roles from dependencies since we're not using it here// Add roles to dependencies

  return (
    <>
      <ErrorModal
        isOpen={showErrorModal}
        onClose={handleErrorClose}
        title="Error"
        message={error || "An error occurred"}
        type="error"
      />

      {/* Success Modal */}
      <ErrorModal
        isOpen={showSuccessModal}
        onClose={handleSuccessClose}
        title="Success"
        message={success || "Employee updated successfully!"}
        type="success"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <div className="bg-white dark:bg-gray-800 w-full max-w-2xl  shadow border border-gray-200 relative z-50 overflow-y-auto mt-18 max-h-[90vh]">
          <div className="sticky top-0 z-10 flex justify-between items-center border-b px-3 py-3 bg-white dark:bg-gray-800">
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
                  id="date_of_leaving"
                  label="Date of Leaving"
                  type="date"
                  value={formData.date_of_leaving || "null"}
                  onChange={handleChange}
                  mandatory={false}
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

                <SelectField
                  id="circle"
                  label="Circle"
                  value={formData.circle || ""}
                  options={circleOptions}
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
              <h4 className="text-[14px] w-1/2 mr-4 font-md text-gray-900 dark:text-gray-300 mb-1">
                <div className="pr-2">
                  <SelectField
                    id="type"
                    label="Type"
                    value={formData.type || ""}
                    options={typeOption}
                    onChange={handleChange}
                  />
                </div>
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
    </>
  );
};

export default EditEmployeeModal;
