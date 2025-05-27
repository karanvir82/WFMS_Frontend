"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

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

const InputField: React.FC<InputFieldProps> = ({ id, label, type = 'text', value, onChange, mandatory }) => {
    return (
        <div className="form-group">
            <label htmlFor={id} className="form-label block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label} {mandatory ? <span className="text-red-500">*</span> : ''}
            </label>
            <input
                type={type}
                id={id}
                value={value}
                onChange={onChange}
                className="form-input w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder={`Enter ${label.toLowerCase()}`}
            />
        </div>
    );
};

const SelectField: React.FC<SelectFieldProps> = ({ id, label, options, value, onChange, mandatory }) => {
    return (
        <div className="form-group">
            <label htmlFor={id} className="form-label block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label} {mandatory ? <span className="text-red-500">*</span> : ''}
            </label>
            <select
                id={id}
                value={value}
                onChange={onChange}
                className="form-input w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
    1: ['employee_code', 'email_id', 'first_name', 'last_name', 'phone'],
    2: [],
    3: ['designation', 'circle', 'branch', 'department', 'division', 'date_of_joining'],
    4: [],
};

interface EditEmployeeModalProps {
    user: User;
    onClose: () => void;
    onUserUpdated: () => void;
}

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({ user, onClose, onUserUpdated }) => {
    const router = useRouter();
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Initialize formData with user data
    useEffect(() => {
        const permanentAddress = user.employeeAddresses.find(addr => addr.address_type.toLowerCase() === 'permanent') || {
            res_no: '', res_name: '', road_street: '', locality_area: '', city: '', state: '', pincode: '',
        };
        const [firstName, ...rest] = user.name.split(' ');
        const middleName = rest.slice(0, -1).join(' ');
        const lastName = rest[rest.length - 1] || '';
        setFormData({
            employee_code: user.employee_code || '',
            first_name: firstName || '',
            middle_name: middleName || '',
            last_name: lastName || '',
            email_id: user.email || '',
            phone: user.phone || '',
            date_of_birth: user.date_of_birth || '',
            gender: user.gender || '',
            short_name: user.short_name || '',
            fathers_name: '',
            mothers_name: '',
            marital_status: '',
            spouse_name: '',
            alternate_phone: '',
            pan_no: '',
            adhar_no: '',
            designation: user.employeeJobDetail.designation || '',
            department: user.employeeJobDetail.department || '',
            branch: user.employeeJobDetail.branch || '',
            division: user.employeeJobDetail.division || '',
            date_of_joining: user.employeeJobDetail.date_of_joining || '',
            date_of_leaving: user.employeeJobDetail.date_of_leaving || '',
            circle: user.employeeJobDetail.circle || '',
            res_no: permanentAddress.res_no || '',
            res_name: permanentAddress.res_name || '',
            road_street: permanentAddress.road_street || '',
            locality_area: permanentAddress.locality_area || '',
            city: permanentAddress.city || '',
            state: permanentAddress.state || '',
            pincode: permanentAddress.pincode || '',
        });
    }, [user]);

    const refreshAccessToken = async () => {
        try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) throw new Error('No refresh token available');
            const response = await fetch('http://51.20.4.207:8000/refresh-token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: refreshToken }),
            });
            if (!response.ok) throw new Error('Failed to refresh token');
            const data = await response.json();
            localStorage.setItem('access_token', data.access_token);
            return data.access_token;
        } catch (error) {
            console.error('Error refreshing token:', error);
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            setError('Session expired. Please log in again.');
            setTimeout(() => router.push('/login'), 2000);
            return null;
        }
    };

    const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
        let token = localStorage.getItem('access_token');
        const headers = { ...options.headers, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
        let response = await fetch(url, { ...options, headers });
        if (response.status === 401) {
            token = await refreshAccessToken();
            if (token) {
                headers.Authorization = `Bearer ${token}`;
                response = await fetch(url, { ...options, headers });
            }
        }
        return response;
    };

    const validateForm = useCallback(() => {
        let missingFields: string[] = [];

        // Validate always-mandatory fields
        for (const page of Object.keys(mandatoryFields).map(Number)) {
            const pageMissing = mandatoryFields[page].filter(field => !formData[field] || formData[field].trim() === '');
            missingFields = [...missingFields, ...pageMissing];
        }

        return missingFields;
    }, [formData]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        e.stopPropagation();
        e.preventDefault();
        setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setIsLoading(true);

        const missingFields = validateForm();
        if (missingFields.length > 0) {
            setError(`Please fill in all mandatory fields: ${missingFields.join(', ')}`);
            setIsLoading(false);
            return;
        }

        const requestBody = {
            core: {
                employee_code: formData.employee_code || null,
                email: formData.email_id || null,
                first_name: formData.first_name || null,
                middle_name: formData.middle_name || null,
                last_name: formData.last_name || null,
                short_name: formData.short_name || null,
                phone: formData.phone || null,
                dob: formData.date_of_birth || null,
                gender: formData.gender || null,
            },
            emp_details: {
                fathers_name: formData.fathers_name || null,
                mothers_name: formData.mothers_name || null,
                marital_status: formData.marital_status || "Single",
                spouse_name: formData.spouse_name || null,
                alternate_phone: formData.alternate_phone || null,
                pan_no: formData.pan_no || null,
                adhar_no: formData.adhar_no || null,
            },
            addresses: [
                {
                    type: 'permanent',
                    res_no: formData.res_no || null,
                    res_name: formData.res_name || null,
                    road_street: formData.road_street || null,
                    locality_area: formData.locality_area || null,
                    city: formData.city || null,
                    state: formData.state || null,
                    pincode: parseInt(formData.pincode) || 0,
                },
            ],
            job_details: {
                designation: formData.designation || null,
                circle: formData.circle || null,
                branch: formData.branch || null,
                department: formData.department || null,
                division: formData.division || null,
                date_of_joining: formData.date_of_joining || '-',
                date_of_leaving: formData.date_of_leaving || '-',
            },
        };

        try {
            const response = await fetchWithAuth(`http://51.20.4.207:8000/employee/${user.id}`, {
                method: 'PUT',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            if (response.ok) {
                const result = await response.json();
                if (result.code === 200) {
                    setSuccess(result.message || 'Employee updated successfully!');
                    onUserUpdated();
                } else {
                    setError(result.message || 'Failed to update employee.');
                }
            } else {
                const result = await response.json();
                if (response.status === 422) {
                    const errors = result.detail.map((err: any) => `${err.loc.join(' -> ')}: ${err.msg}`).join(', ');
                    setError(`Validation error: ${errors}`);
                } else if (response.status === 401) {
                    setError('Unauthorized: Invalid or missing token.');
                } else {
                    setError(result.message || 'Failed to update employee.');
                }
            }
        } catch (err) {
            setError('An error occurred while updating the employee.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-lg shadow-lg border border-gray-200 relative z-50 overflow-y-auto mt-18 max-h-[90vh]">
                <div className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 rounded-t-lg border-b px-4 py-2">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Edit Employee</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 text-lg"
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>
                <form className="p-6 space-y-6" onSubmit={handleSubmit}>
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
                        <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                            Basic Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField
                                id="employee_code"
                                label="Employee Code"
                                value={formData.employee_code || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[1].includes('employee_code')}
                            />
                            <InputField
                                id="first_name"
                                label="First Name"
                                value={formData.first_name || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[1].includes('first_name')}
                            />
                            <InputField
                                id="middle_name"
                                label="Middle Name"
                                value={formData.middle_name || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="last_name"
                                label="Last Name"
                                value={formData.last_name || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[1].includes('last_name')}
                            />
                            <InputField
                                id="email_id"
                                label="E-Mail ID"
                                type="email"
                                value={formData.email_id || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[1].includes('email_id')}
                            />
                            <InputField
                                id="phone"
                                label="Phone"
                                value={formData.phone || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[1].includes('phone')}
                            />
                            <InputField
                                id="date_of_birth"
                                label="Date of Birth"
                                type="date"
                                value={formData.date_of_birth || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <SelectField
                                id="gender"
                                label="Gender"
                                options={[
                                    { value: '', label: 'Select gender' },
                                    { value: 'male', label: 'Male' },
                                    { value: 'female', label: 'Female' },
                                    { value: 'other', label: 'Other' },
                                ]}
                                value={formData.gender || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="short_name"
                                label="Short Name"
                                value={formData.short_name || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                        </div>
                    </div>

                    {/* Personal Details */}
                    <div className="form-section">
                        <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                            Personal Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField
                                id="fathers_name"
                                label="Father's Name"
                                value={formData.fathers_name || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="mothers_name"
                                label="Mother's Name"
                                value={formData.mothers_name || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <SelectField
                                id="marital_status"
                                label="Marital Status"
                                options={[
                                    { value: '', label: 'Select marital status' },
                                    { value: 'Single', label: 'Single' },
                                    { value: 'Married', label: 'Married' },
                                    { value: 'Divorced', label: 'Divorced' },
                                    { value: 'Widowed', label: 'Widowed' },
                                ]}
                                value={formData.marital_status || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="spouse_name"
                                label="Spouse Name"
                                value={formData.spouse_name || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="alternate_phone"
                                label="Alternate Phone"
                                value={formData.alternate_phone || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="pan_no"
                                label="PAN"
                                value={formData.pan_no || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="adhar_no"
                                label="Aadhar No."
                                value={formData.adhar_no || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                        </div>
                    </div>

                    {/* Job Details */}
                    <div className="form-section">
                        <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                            Job Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField
                                id="designation"
                                label="Designation"
                                value={formData.designation || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[3].includes('designation')}
                            />
                            <InputField
                                id="department"
                                label="Department"
                                value={formData.department || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[3].includes('department')}
                            />
                            <InputField
                                id="branch"
                                label="Branch"
                                value={formData.branch || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[3].includes('branch')}
                            />
                            <InputField
                                id="division"
                                label="Division"
                                value={formData.division || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[3].includes('division')}
                            />
                            <InputField
                                id="date_of_joining"
                                label="Date of Joining"
                                type="date"
                                value={formData.date_of_joining || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[3].includes('date_of_joining')}
                            />
                            <InputField
                                id="date_of_leaving"
                                label="Date of Leaving"
                                type="date"
                                value={formData.date_of_leaving || 'null'}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="circle"
                                label="Circle"
                                value={formData.circle || ''}
                                onChange={handleChange}
                                mandatory={mandatoryFields[3].includes('circle')}
                            />
                        </div>
                    </div>

                    {/* Address Details */}
                    <div className="form-section">
                        <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                            Address Details
                        </h3>
                        <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Permanent Address</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField
                                id="res_no"
                                label="Res. No."
                                value={formData.res_no || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="res_name"
                                label="Res. Name"
                                value={formData.res_name || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="road_street"
                                label="Road/Street"
                                value={formData.road_street || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="locality_area"
                                label="Locality/Area"
                                value={formData.locality_area || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="city"
                                label="City"
                                value={formData.city || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="state"
                                label="State"
                                value={formData.state || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                            <InputField
                                id="pincode"
                                label="Pincode"
                                value={formData.pincode || ''}
                                onChange={handleChange}
                                mandatory={false}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="p-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md disabled:bg-gray-400"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md disabled:bg-gray-400"
                        >
                            {isLoading ? 'Updating...' : 'Update Employee'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditEmployeeModal;