'use client';

import React from "react";

interface PermissionSectionProps {
    title: string;
    permissions: { [key: string]: boolean };
    accessLevels: { id: number; access_name: string }[];
    onChange: (updatedPermissions: { [key: string]: boolean }) => void;
}

const PermissionSection: React.FC<PermissionSectionProps> = ({ title, permissions, accessLevels, onChange }) => {
    const handleCheckboxChange = (accessName: string, checked: boolean) => {
        onChange({
            ...permissions,
            [accessName]: checked,
        });
    };

    return (
        <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                {title}
            </h3>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100 dark:bg-gray-700">
                            {accessLevels.map((level) => (
                                <th
                                    key={level.id}
                                    className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-700 dark:text-gray-300"
                                >
                                    {level.access_name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="bg-white dark:bg-gray-800">
                            {accessLevels.map((level) => (
                                <td
                                    key={level.id}
                                    className="border border-gray-300 dark:border-gray-600 px-4 py-2"
                                >
                                    <input
                                        type="checkbox"
                                        checked={permissions[level.access_name] || false}
                                        onChange={(e) =>
                                            handleCheckboxChange(level.access_name, e.target.checked)
                                        }
                                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PermissionSection;
