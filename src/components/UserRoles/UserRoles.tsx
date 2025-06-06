'use client';

import React, { useState, useEffect } from 'react';

interface PermissionSectionProps {
    title: string;
    permissions: { [key: string]: boolean };
    accessLevels: { id: number; access_name: string }[];
    onChange: (updatedPermissions: { [key: string]: boolean }) => void;
    isSubmitting: boolean;
}

const PermissionSection: React.FC<PermissionSectionProps> = ({
    title,
    permissions,
    accessLevels,
    onChange,
    isSubmitting,
}) => {
    const [fullAccess, setFullAccess] = useState(false);

    // Filter out "Full Access" from accessLevels to avoid duplicate column
    const filteredAccessLevels = accessLevels.filter(
        (level) => level.access_name.toLowerCase() !== 'full access'
    );

    // Update fullAccess state based on permissions
    useEffect(() => {
        const allSelected = filteredAccessLevels.every(
            (level) => permissions[level.access_name]
        );
        setFullAccess(allSelected && !permissions['Full Access']);
    }, [permissions, filteredAccessLevels]);

    // Handle individual permission checkbox change
    const handleCheckboxChange = (accessName: string, checked: boolean) => {
        const updatedPermissions = {
            ...permissions,
            [accessName]: checked,
        };
        // If unchecking any individual permission, ensure Full Access is unchecked
        if (!checked && permissions['Full Access']) {
            updatedPermissions['Full Access'] = false;
        }
        onChange(updatedPermissions);
    };

    // Handle Full Access checkbox change
    const handleFullAccessChange = (checked: boolean) => {
        setFullAccess(checked);
        const updatedPermissions: { [key: string]: boolean } = {
            ...permissions,
            'Full Access': checked,
        };
        // Set all permissions to the checked state if Full Access is checked or unchecked
        filteredAccessLevels.forEach((level) => {
            updatedPermissions[level.access_name] = checked;
        });
        onChange(updatedPermissions);
    };

    return (
        <div className="mb-1">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
                {title}
            </h3>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-50 dark:bg-gray-700">
                            <th className="border border-gray-300 dark:border-gray-600 px-4 py-1 text-xs text-left text-gray-700 dark:text-gray-300">
                                Full Access
                            </th>
                            {filteredAccessLevels.map((level) => (
                                <th
                                    key={level.id}
                                    className="border border-gray-300 dark:border-gray-600 px-4 py-1 text-xs text-left text-gray-700 dark:text-gray-300"
                                >
                                    {level.access_name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="bg-white dark:bg-gray-800">
                            <td className="border border-gray-300 dark:border-gray-600 px-4 py-1">
                                <input
                                    type="checkbox"
                                    checked={fullAccess || permissions['Full Access']}
                                    onChange={(e) => handleFullAccessChange(e.target.checked)}
                                    disabled={isSubmitting}
                                    className={`text-blue-600 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                />
                            </td>
                            {filteredAccessLevels.map((level) => (
                                <td
                                    key={level.id}
                                    className="border border-gray-300 dark:border-gray-600 px-4 py-1"
                                >
                                    <input
                                        type="checkbox"
                                        checked={permissions[level.access_name] || permissions['Full Access'] || false}
                                        onChange={(e) => handleCheckboxChange(level.access_name, e.target.checked)}
                                        disabled={isSubmitting}
                                        className={`text-blue-600 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                                            }`}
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