'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const RolesTable = () => {
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRoles = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch('http://51.20.4.207:8000/roles/get-roles', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      const activeRoles = data.data.filter((role: any) => role.is_active === 1);
      setRoles(activeRoles);
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleDelete = async (roleId: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this role?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://51.20.4.207:8000/roles/delete-roles', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role_id: [roleId] }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to delete role');
      }

      alert(responseData.message || 'Role deleted successfully!');
      fetchRoles(); // ✅ Re-fetch after deletion
    } catch (error) {
      console.error('Deletion error:', error);
      alert('Failed to delete role.');
    }


  }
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
                    {isLoading ? (
      Array.from({ length: 5 }).map((_, index) => (
        <tr key={index} className="border-t animate-pulse">
          <td className="px-4 py-2">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </td>
          <td className="px-4 py-2">
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </td>
          <td className="px-4 py-2 flex space-x-2 justify-end">
            <div className="h-4 bg-gray-200 rounded w-12"></div>
            <div className="h-4 bg-gray-200 rounded w-12"></div>
            <div className="h-4 bg-gray-200 rounded w-12"></div>
          </td>
        </tr>
      ))
    ) : (
                        roles.map((role, index) => (
                            <tr key={index} className="border-t">
                                <td className="px-4 py-2 text-sm text-gray-900">
                                    {role.role_name}
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-600">{role.description}</td>
                                <td className="px-4 py-2 text-sm text-gray-600 flex space-x-2 justify-end">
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
                                    <button className='text-red hover:underline' onClick={()=>handleDelete(role.id)}>Delete</button>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RolesTable;