'use client';
import React from 'react';
import Link from 'next/link';

const RolesTable = ({ roles = [] }) => {
    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-semibold">Roles</h1>
                <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"> <Link
                    href={{
                        pathname: '/admin/createroles',
                    }}

                >
                    New Role
                </Link></button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Role Name</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Description</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {roles.map((role, index) => (
                            <tr key={index} className="border-t">
                                <td className="px-4 py-2 text-sm text-gray-900">
                                    {role.name}
                                    {index === 0 && (
                                        <span className="ml-2 inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                                            Update Required
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-600">{role.description}</td>
                                <td className="px-4 py-2 text-sm text-gray-600 flex space-x-2">
                                    <Link
                                        href={{
                                            pathname: '/admin/createroles',
                                            query: { role: JSON.stringify(role) },
                                        }}
                                        className="text-blue-500 hover:underline"
                                    >
                                        Edit
                                    </Link>
                                    <button className="text-blue-500 hover:underline">Clone</button>
                                    <button className="text-red-500 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RolesTable;