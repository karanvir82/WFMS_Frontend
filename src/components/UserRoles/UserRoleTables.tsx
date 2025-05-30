'use client';
import React, { useState, useEffect } from 'react';
import PermissionSection from './UserRoles';
import { useRouter, useSearchParams } from 'next/navigation';
import Loader from '@/components/common/Loader';

interface RoleSection {
    title: string;
    permissions: { [key: string]: boolean };
}

const EditRole: React.FC = () => {
    const [roleName, setRoleName] = useState('');
    const [description, setDescription] = useState('');
    const [features, setFeaturesList] = useState<{ id: number; feature_name: string }[]>([]);
    const [access_levels, setAccessLevels] = useState<{ id: number; access_name: string }[]>([]);
    const [roleSections, setRoleSections] = useState<RoleSection[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [modalMessage, setModalMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [roleId, setRoleId] = useState<number | null>(null);
    const router = useRouter();
    const searchParams = useSearchParams();

    const refreshAccessToken = async () => {
        try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) throw new Error('No refresh token available');

            const response = await fetch('http://69.62.85.16:8000/refresh-token', {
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
            setModalMessage('Session expired. Please log in again.');
            setIsSuccess(false);
            setShowModal(true);
            setTimeout(() => router.push('/login'), 2000);
            return null;
        }
    };

    const fetchWithAuth = async (url: string, options: RequestInit) => {
        let token = localStorage.getItem('access_token');
        const headers = {
            ...options.headers,
            Authorization: `Bearer ${token}`,
        };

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

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await fetchWithAuth('http://69.62.85.16:8000/features-access', {
                    headers: { 'Content-Type': 'application/json' },
                });

                if (!response.ok) throw new Error('Failed to fetch data');

                const result = await response.json();
                const fetchedFeatures = result.data.features;
                const fetchedAccessLevels = result.data.access_levels;

                setFeaturesList(fetchedFeatures);
                setAccessLevels(fetchedAccessLevels);

                let initializedSections: RoleSection[] = fetchedFeatures.map((feature: any) => {
                    const emptyPermissions: { [key: string]: boolean } = {};
                    fetchedAccessLevels.forEach((level: any) => {
                        emptyPermissions[level.access_name] = false;
                    });
                    return {
                        title: feature.feature_name,
                        permissions: emptyPermissions,
                    };
                });

                const roleQuery = searchParams.get('role');
                if (roleQuery) {
                    const role = JSON.parse(roleQuery);
                    setIsEditing(true);
                    setRoleId(role.id);
                    setRoleName(role.role_name);
                    setDescription(role.description || '');

                    initializedSections = initializedSections.map((section) => {
                        const roleFeature = role.features.find(
                            (f: any) => f.feature_name === section.title
                        );
                        if (roleFeature) {
                            const permissions = { ...section.permissions };
                            roleFeature.access_levels.forEach((access: any) => {
                                if (permissions.hasOwnProperty(access.access)) {
                                    permissions[access.access] = true;
                                }
                            });
                            return { ...section, permissions };
                        }
                        return section;
                    });
                }

                setRoleSections(initializedSections);
            } catch (error) {
                console.error('Error fetching role metadata:', error);
                setModalMessage('Failed to load role data.');
                setIsSuccess(false);
                setShowModal(true);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [searchParams]);

    const handlePermissionChange = (index: number, updatedPermissions: { [key: string]: boolean }) => {
        setRoleSections((prevSections) => {
            const newSections = [...prevSections];
            newSections[index] = {
                ...newSections[index],
                permissions: updatedPermissions,
            };
            return newSections;
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const featureIdMap = Object.fromEntries(features.map((f) => [f.feature_name, f.id]));
        const accessLevelMap = Object.fromEntries(access_levels.map((al) => [al.access_name, al.id]));

        // Construct features array to be compatible with both create and edit role APIs
        const featuresPayload = roleSections.map((section) => {
            const access = Object.entries(section.permissions)
                .map(([perm, value]) => ({
                    id: accessLevelMap[perm],
                    have_access: value,
                }));
            const accessLevelIds = access
                .filter((a) => a.have_access)
                .map((a) => a.id);
            const isActive = access.some((a) => a.have_access) ? 1 : 0;

            return {
                feature_id: featureIdMap[section.title],
                is_active: isActive, // Required for edit role API
                access: access, // Required for edit role API
                access_level_id: accessLevelIds, // Required for create role API
            };
        });

        // Basic validation
        if (!roleName.trim()) {
            setModalMessage('Role name is required.');
            setIsSuccess(false);
            setShowModal(true);
            setIsSubmitting(false);
            return;
        }

        // Check if at least one feature has access
        const hasAnyAccess = featuresPayload.some((feature) => feature.is_active === 1);
        if (!hasAnyAccess) {
            setModalMessage('At least one permission must be selected.');
            setIsSuccess(false);
            setShowModal(true);
            setIsSubmitting(false);
            return;
        }

        const payload = {
            role_name: roleName,
            description,
            features: featuresPayload,
        };

        try {
            const url = isEditing
                ? `http://69.62.85.16:8000/roles/${roleId}`
                : 'http://69.62.85.16:8000/roles/create-role';
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetchWithAuth(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            let responseData;
            try {
                responseData = await response.json();
            } catch (jsonError) {
                console.error('Error parsing JSON response:', jsonError);
                throw new Error('Invalid response from server');
            }

            if (!response.ok) {
                let errorMessage = `Failed to ${isEditing ? 'update' : 'create'} role.`;
                if (response.status === 400) {
                    errorMessage = responseData?.message || 'A role with this name already exists.';
                } else if (response.status === 403) {
                    errorMessage = 'You do not have permission to perform this action.';
                } else if (response.status === 500) {
                    errorMessage = 'Server error. Please try again later.';
                } else if (responseData?.message) {
                    errorMessage = responseData.message;
                }
                throw new Error(errorMessage);
            }

            setModalMessage(responseData?.message || `Role ${isEditing ? 'updated' : 'created'} successfully!`);
            setIsSuccess(true);
            setShowModal(true);
            setTimeout(() => {
                setShowModal(false);
                router.push('/admin/userroles');
            }, 2000);
        } catch (error: any) {
            console.error('Submission error:', {
                message: error.message,
                stack: error.stack,
            });
            setModalMessage(error.message || `Failed to ${isEditing ? 'update' : 'create'} role.`);
            setIsSuccess(false);
            setShowModal(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setModalMessage('');
    };

    return (
        <div className="min-h-screen justify-items-start justify-start bg-white dark:bg-gray-900 p-4">
            {loading ? (
                <Loader />
            ) : (
                <>
                    <h2 className="relative text-md text-[#000] dark:text-gray-100 mb-4 heading-underline">
                        {isEditing ? 'Edit Role' : 'Create Role'}
                    </h2>
                    <div className="w-[75%] bg-white dark:bg-gray-800">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="roleName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Role Name*
                                </label>
                                <input
                                    type="text"
                                    id="roleName"
                                    value={roleName}
                                    onChange={(e) => setRoleName(e.target.value)}
                                    disabled={isSubmitting}
                                    className={`w-full p-1 px-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    placeholder="Role Name"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Description
                                </label>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={isSubmitting}
                                    className={`w-full px-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    placeholder="Enter a description for this role"
                                    rows={3}
                                />
                            </div>
                            {roleSections.map((section, index) => (
                                <PermissionSection
                                    key={index}
                                    title={section.title}
                                    permissions={section.permissions}
                                    accessLevels={access_levels}
                                    onChange={(updatedPermissions) => handlePermissionChange(index, updatedPermissions)}
                                    isSubmitting={isSubmitting}
                                />
                            ))}
                            <div className="flex justify-end space-x-4">
                                <button
                                    type="button"
                                    className={`px-4 py-2 bg-gray-200 dark:bg-gray-600 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    onClick={() => router.push('/admin/userroles')}
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`px-4 py-2 bg-blue-600 text-sm text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {showModal && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
                                <h3 className={`text-lg font-semibold ${isSuccess ? 'text-green-600' : 'text-red-600'} dark:${isSuccess ? 'text-green-400' : 'text-red-400'}`}>
                                    {isSuccess ? 'Success' : 'Error'}
                                </h3>
                                <p className="mt-2 text-gray-700 dark:text-gray-300">{modalMessage || 'An error occurred.'}</p>
                                <div className="mt-4 flex justify-end">
                                    <button
                                        onClick={closeModal}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default EditRole;