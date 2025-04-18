'use client';
import React from 'react';
import Link from 'next/link';

// Define the Employee interface for type safety
interface Employee {
    employeeId: string;
    firstName: string;
    lastName: string;
    email: string;
    designation: string;
    department: string;
}

// Dummy data for 10 employees (removed dateOfJoining)
const employees: Employee[] = [
    {
        employeeId: 'EMP001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@company.com',
        designation: 'Software Engineer',
        department: 'Engineering',
    },
    {
        employeeId: 'EMP002',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@company.com',
        designation: 'Product Manager',
        department: 'Product',
    },
    {
        employeeId: 'EMP003',
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice.johnson@company.com',
        designation: 'Data Analyst',
        department: 'Analytics',
    },
    {
        employeeId: 'EMP004',
        firstName: 'Bob',
        lastName: 'Williams',
        email: 'bob.williams@company.com',
        designation: 'DevOps Engineer',
        department: 'Engineering',
    },
    {
        employeeId: 'EMP005',
        firstName: 'Emma',
        lastName: 'Brown',
        email: 'emma.brown@company.com',
        designation: 'HR Manager',
        department: 'Human Resources',
    },
    {
        employeeId: 'EMP006',
        firstName: 'Michael',
        lastName: 'Davis',
        email: 'michael.davis@company.com',
        designation: 'UX Designer',
        department: 'Design',
    },
    {
        employeeId: 'EMP007',
        firstName: 'Sarah',
        lastName: 'Miller',
        email: 'sarah.miller@company.com',
        designation: 'Marketing Specialist',
        department: 'Marketing',
    },
    {
        employeeId: 'EMP008',
        firstName: 'David',
        lastName: 'Wilson',
        email: 'david.wilson@company.com',
        designation: 'Financial Analyst',
        department: 'Finance',
    },
    {
        employeeId: 'EMP009',
        firstName: 'Laura',
        lastName: 'Taylor',
        email: 'laura.taylor@company.com',
        designation: 'QA Engineer',
        department: 'Engineering',
    },
    {
        employeeId: 'EMP010',
        firstName: 'James',
        lastName: 'Anderson',
        email: 'james.anderson@company.com',
        designation: 'Sales Manager',
        department: 'Sales',
    },
];

const Employees: React.FC = () => {
    return (
        <div className="container mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Employees</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300 dark:border-gray-600">
                    <thead>
                        <tr className="bg-gray-100 dark:bg-gray-700">
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Employee ID
                            </th>
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                First Name
                            </th>
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Last Name
                            </th>
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Email
                            </th>
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Designation
                            </th>
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Department
                            </th>
                            <th className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Edit
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((employee, index) => (
                            <tr
                                key={employee.employeeId}
                                className={`${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900'
                                    } hover:bg-gray-100 dark:hover:bg-gray-700`}
                            >
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    {employee.employeeId}
                                </td>
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    {employee.firstName}
                                </td>
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    {employee.lastName}
                                </td>
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    {employee.email}
                                </td>
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    {employee.designation}
                                </td>
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    {employee.department}
                                </td>
                                <td className="px-4 py-2 border-b border-gray-300 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100">
                                    <Link href={`/employees/edit/${employee.employeeId}`}>
                                        <button
                                            className="text-blue-500 hover:text-blue-700 focus:outline-none"
                                            aria-label={`Edit employee ${employee.employeeId}`}
                                        >
                                            ✏️
                                        </button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Employees;