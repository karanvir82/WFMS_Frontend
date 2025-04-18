'use client';
import React, { useState } from 'react';

// Define interfaces for component props
interface InputFieldProps {
    id: string;
    label: string;
    type?: string;
}

interface SelectFieldProps {
    id: string;
    label: string;
    options: string[];
}

const EmployeeInput: React.FC = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Define mandatory fields for each page
    const mandatoryFields: Record<number, string[]> = {
        1: ['empId', 'firstName', 'lastName', 'email', 'mobile', 'dateOfJoining', 'designation', 'department', 'shortName'],
        2: ['fathersName', 'mothersName', 'dateOfBirth', 'sex', 'maritalStatus', 'aadharNo', 'pan', 'rejoinee'],
        3: ['occupation', 'grade', 'branch', 'division'],
        4: ['bankAccountNo', 'bankName', 'ifscCode', 'esiApplicable', 'pfApplicable'],
        5: ['currentResNo', 'currentResName', 'currentRoadStreet', 'currentLocalityArea', 'currentCityDistrict', 'currentState', 'currentPincode'],
        6: ['permResNo', 'permResName', 'permRoadStreet', 'permLocalityArea', 'permCityDistrict', 'permState', 'permPincode', 'zeroPension', 'zeroPt'],
    };

    // Validate mandatory fields for a given page
    const validatePage = (page: number): string[] => {
        return mandatoryFields[page].filter((field) => !formData[field] || formData[field].trim() === '');
    };

    // Validate all mandatory fields across all pages
    const validateAllPages = (): string[] => {
        let missingFields: string[] = [];
        for (const page of Object.keys(mandatoryFields).map(Number)) {
            const pageMissing = validatePage(page);
            missingFields = [...missingFields, ...pageMissing];
        }
        return missingFields;
    };

    const handleNext = () => {
        const missingFields = validatePage(step);
        if (missingFields.length > 0) {
            setError(`Please fill in all mandatory fields: ${missingFields.join(', ')}`);
            return;
        }
        setError(null);
        setStep(step + 1);
    };

    const handlePrev = () => {
        const missingFields = validatePage(step);
        if (missingFields.length > 0) {
            setError(`Please fill in all mandatory fields: ${missingFields.join(', ')}`);
            return;
        }
        setError(null);
        setStep(step - 1);
    };

    const handlePageClick = (page: number) => {
        const missingFields = validatePage(step);
        if (missingFields.length > 0) {
            setError(`Please fill in all mandatory fields: ${missingFields.join(', ')}`);
            return;
        }
        setError(null);
        setStep(page);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setIsLoading(true);

        // Validate all mandatory fields
        const missingFields = validateAllPages();
        if (missingFields.length > 0) {
            setError(`Please fill in all mandatory fields: ${missingFields.join(', ')}`);
            setIsLoading(false);
            return;
        }

        // Structure formData into API request body for /employee/manual
        const requestBody = {
            core: {
                employee_code: formData.empId || '',
                salutation: formData.salutation || '',
                first_name: formData.firstName || '',
                middle_name: formData.middleName || '',
                last_name: formData.lastName || '',
                user_name: formData.shortName || '',
                fathers_name: formData.fathersName || '',
                mothers_name: formData.mothersName || '',
                date_of_birth: formData.dateOfBirth || '',
                gender: formData.sex || '',
                marital_status: formData.maritalStatus || '',
                spouse_name: formData.spouseName || '',
                email_id: formData.email || '',
                std_code: parseInt(formData.stdCode) || 0,
                phone: parseInt(formData.mobile) || 0,
                alternate_phone: parseInt(formData.phone) || 0,
                pan_no: formData.pan || '',
                adhar_no: formData.aadharNo || '',
            },
            addresses: [
                {
                    address_type: 'present',
                    res_no: formData.currentResNo || '',
                    res_name: formData.currentResName || '',
                    road_street: formData.currentRoadStreet || '',
                    locality_area: formData.currentLocalityArea || '',
                    city: formData.currentCityDistrict || '',
                    state: formData.currentState || '',
                    pincode: parseInt(formData.currentPincode) || 0,
                },
                {
                    address_type: 'permanent',
                    res_no: formData.permResNo || '',
                    res_name: formData.permResName || '',
                    road_street: formData.permRoadStreet || '',
                    locality_area: formData.permLocalityArea || '',
                    city: formData.permCityDistrict || '',
                    state: formData.permState || '',
                    pincode: parseInt(formData.permPincode) || 0,
                },
            ],
            bank: {
                account_number: parseInt(formData.bankAccountNo) || 0,
                bank_name: formData.bankName || '',
                ifsc_code: formData.ifscCode || '',
            },
            employment: {
                is_rejoined: formData.rejoinee ? formData.rejoinee.toLowerCase() === 'yes' : false,
                previous_employee_code: formData.prevEmpId || '',
                designation: formData.designation || '',
                occupation: formData.occupation || '',
                department: formData.department || '',
                grade: formData.grade || '',
                branch: formData.branch || '',
                division: formData.division || '',
                date_of_joining: formData.dateOfJoining || '',
                salary_calculated_from: formData.salaryCalculateFrom || '',
                date_of_leaving: formData.dateOfLeaving || '',
                reason_for_leaving: formData.reasonForLeaving || '',
                salary_structure: formData.salStructure || '',
                attendance: formData.attendance || '',
                director: formData.director ? formData.director.toLowerCase() === 'yes' : false,
                circle: formData.wardCircle || '',
            },
            statutory: {
                is_esi_applicable: formData.esiApplicable || '',
                esi_no: formData.esiNo || '',
                esi_dispensary: formData.esiDispensary || '',
                is_pf_applicable: formData.pfApplicable || '',
                pf_number: formData.pfNo || '',
                dept_file_pf_number: formData.pfNoDept || '',
                uan_number: formData.uanNo || '',
                restrict_pf: formData.restrictPf ? formData.restrictPf.toLowerCase() === 'yes' : false,
                zero_pension: formData.zeroPension ? formData.zeroPension.toLowerCase() === 'yes' : false,
                zero_pt: formData.zeroPt ? formData.zeroPt.toLowerCase() === 'yes' : false,
            },
        };

        try {
            const response = await fetch('http://51.20.4.207:8000/employee/manual', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            const result = await response.json();

            if (response.ok) {
                setSuccess('Employee created successfully!');
                setFormData({});
                setStep(1);
            } else {
                setError(result.message || 'Failed to submit form. Please check your inputs.');
            }
        } catch (err) {
            setError('An error occurred while submitting the form.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            setError('Please select a file to upload.');
            return;
        }

        setError(null);
        setSuccess(null);
        setIsLoading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://51.20.4.207:8000/employee/bulk', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                },
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                setSuccess(result.message || 'Bulk upload successful!');
                e.target.value = '';
            } else {
                setError(result.message || 'Failed to upload file. Please check the file format.');
            }
        } catch (err) {
            setError('An error occurred while uploading the file.');
        } finally {
            setIsLoading(false);
        }
    };

    const pages = [
        'Basic Information',
        'Personal Details',
        'Job Details',
        'Banking Details',
        'Address Details',
        'Additional Details',
    ];

    const Page1 = () => (
        <div className="form-section">
            <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Basic Information
            </h3>
            <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField id="empId" label="Employee ID" />
                <SelectField id="salutation" label="Salutation" options={['', 'Mr.', 'Mrs.', 'Ms.', 'Dr.']} />
                <InputField id="firstName" label="First Name" />
                <InputField id="middleName" label="Middle Name" />
                <InputField id="lastName" label="Last Name" />
                <InputField id="email" label="E-Mail ID" type="email" />
                <InputField id="mobile" label="Mobile" />
                <InputField id="dateOfJoining" label="Date of Joining" type="date" />
                <InputField id="designation" label="Designation" />
                <InputField id="department" label="Department" />
                <InputField id="shortName" label="Short Name" />
            </div>
            <div className="form-actions flex justify-end mt-4">
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isLoading}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Next
                </button>
            </div>
        </div>
    );

    const Page2 = () => (
        <div className="form-section">
            <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Personal Details
            </h3>
            <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField id="fathersName" label="Father's Name" />
                <InputField id="mothersName" label="Mother's Name" />
                <InputField id="dateOfBirth" label="Date of Birth" type="date" />
                <SelectField id="sex" label="Sex" options={['', 'Male', 'Female', 'Other']} />
                <SelectField
                    id="maritalStatus"
                    label="Marital Status"
                    options={['', 'Single', 'Married', 'Divorced', 'Widowed']}
                />
                <InputField id="spouseName" label="Spouse Name" />
                <InputField id="aadharNo" label="Aadhar No." />
                <InputField id="pan" label="PAN" />
                <SelectField id="rejoinee" label="Rejoinee" options={['', 'Yes', 'No']} />
                <InputField id="prevEmpId" label="Prev. Empid/Refno" />
            </div>
            <div className="form-actions flex justify-between mt-4">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={isLoading}
                    className="p-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Previous
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isLoading}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Next
                </button>
            </div>
        </div>
    );

    const Page3 = () => (
        <div className="form-section">
            <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Job Details
            </h3>
            <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField id="occupation" label="Occupation" />
                <InputField id="grade" label="Grade" />
                <InputField id="branch" label="Branch" />
                <InputField id="division" label="Division" />
                <InputField id="salaryCalculateFrom" label="Salary Calculate From" type="date" />
                <InputField id="dateOfLeaving" label="Date of Leaving" type="date" />
                <InputField id="reasonForLeaving" label="Reason for Leaving" />
                <InputField id="salStructure" label="Salary Structure" />
                <InputField id="attendance" label="Attendance" />
                <SelectField id="director" label="Director" options={['', 'Yes', 'No']} />
            </div>
            <div className="form-actions flex justify-between mt-4">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={isLoading}
                    className="p-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Previous
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isLoading}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Next
                </button>
            </div>
        </div>
    );

    const Page4 = () => (
        <div className="form-section">
            <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Banking Details
            </h3>
            <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField id="bankAccountNo" label="Bank Account No." />
                <InputField id="bankName" label="Bank Name" />
                <InputField id="ifscCode" label="IFSC Code" />
                <SelectField id="esiApplicable" label="ESI Applicable" options={['', 'Yes', 'No']} />
                <InputField id="esiNo" label="ESI No" />
                <InputField id="esiDispensary" label="ESI Dispensary" />
                <SelectField id="pfApplicable" label="PF Applicable" options={['', 'Yes', 'No']} />
                <InputField id="pfNo" label="PF No" />
                <InputField id="pfNoDept" label="PF No for Dept File" />
                <InputField id="uanNo" label="UAN NO" />
                <SelectField id="restrictPf" label="Restrict PF" options={['', 'Yes', 'No']} />
            </div>
            <div className="form-actions flex justify-between mt-4">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={isLoading}
                    className="p-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Previous
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isLoading}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Next
                </button>
            </div>
        </div>
    );

    const Page5 = () => (
        <div className="form-section space-y-6">
            <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Address Details
            </h3>
            <div className="address-section">
                <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Current Address</h4>
                <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField id="currentResNo" label="Res. No." />
                    <InputField id="currentResName" label="Res. Name" />
                    <InputField id="currentRoadStreet" label="Road/Street" />
                    <InputField id="currentLocalityArea" label="Locality/Area" />
                    <InputField id="currentCityDistrict" label="City/District" />
                    <InputField id="currentState" label="State" />
                    <InputField id="currentPincode" label="Pincode" />
                </div>
            </div>
            <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField id="stdCode" label="STD Code" />
                <InputField id="phone" label="Phone" />
                <InputField id="wardCircle" label="Ward/Circle" />
                <InputField id="remarks" label="Remarks" />
            </div>
            <div className="form-actions flex justify-between mt-4">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={isLoading}
                    className="p-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Previous
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isLoading}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Next
                </button>
            </div>
        </div>
    );

    const Page6 = () => (
        <div className="form-section space-y-6">
            <h3 className="section-title text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Additional Details
            </h3>
            <div className="address-section">
                <h4 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2">Permanent Address</h4>
                <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField id="permResNo" label="Res. No." />
                    <InputField id="permResName" label="Res. Name" />
                    <InputField id="permRoadStreet" label="Road/Street" />
                    <InputField id="permLocalityArea" label="Locality/Area" />
                    <InputField id="permCityDistrict" label="City/District" />
                    <InputField id="permState" label="State" />
                    <InputField id="permPincode" label="Pincode" />
                </div>
            </div>
            <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectField id="zeroPension" label="Zero Pension" options={['', 'Yes', 'No']} />
                <SelectField id="zeroPt" label="Zero PT" options={['', 'Yes', 'No']} />
            </div>
            <div className="form-actions flex justify-between mt-4">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={isLoading}
                    className="p-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    Previous
                </button>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-400"
                >
                    {isLoading ? 'Submitting...' : 'Submit'}
                </button>
            </div>
        </div>
    );

    const InputField: React.FC<InputFieldProps> = ({ id, label, type = 'text' }) => (
        <div className="form-group">
            <label htmlFor={id} className="form-label block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label} {mandatoryFields[step]?.includes(id) ? <span className="text-red-500">*</span> : ''}
            </label>
            <input
                type={type}
                id={id}
                value={formData[id] || ''}
                onChange={handleChange}
                className="form-input w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder={`Enter ${label.toLowerCase()}`}
            />
        </div>
    );

    const SelectField: React.FC<SelectFieldProps> = ({ id, label, options }) => (
        <div className="form-group">
            <label htmlFor={id} className="form-label block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label} {mandatoryFields[step]?.includes(id) ? <span className="text-red-500">*</span> : ''}
            </label>
            <select
                id={id}
                value={formData[id] || ''}
                onChange={handleChange}
                className="form-input w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                defaultValue=""
            >
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option || `Select ${label.toLowerCase()}`}
                    </option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="flex">
            <div className="form-container flex-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="form-title text-xl font-bold text-gray-900 dark:text-gray-100">
                        Add Employee
                    </h2>
                    {step === 1 && (
                        <label className="flex items-center cursor-pointer">
                            <span className="p-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md">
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
                    <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
                        {success}
                    </div>
                )}
                <form className="form-content space-y-6" onSubmit={handleSubmit}>
                    {step === 1 && <Page1 />}
                    {step === 2 && <Page2 />}
                    {step === 3 && <Page3 />}
                    {step === 4 && <Page4 />}
                    {step === 5 && <Page5 />}
                    {step === 6 && <Page6 />}
                </form>
            </div>
            <div className="sidebar w-64 bg-gray-100 dark:bg-gray-700 p-4 rounded-r-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Sections
                </h3>
                <ul className="space-y-2">
                    {pages.map((pageName, index) => (
                        <li key={index}>
                            <button
                                onClick={() => handlePageClick(index + 1)}
                                disabled={isLoading}
                                className={`w-full text-left p-2 rounded-md ${step === index + 1
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500'
                                    } disabled:bg-gray-400 disabled:text-gray-600`}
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

export default EmployeeInput;