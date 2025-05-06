'use client';
import React, { useState, useEffect } from 'react';
import PermissionSection from './UserRoles';
import { useRouter } from 'next/navigation'; // For redirecting to login page

interface RoleSection {
    title: string;
    permissions: {
        [key: string]: boolean;
    };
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
    const [isSubmitting, setIsSubmitting] = useState(false); // New state for submission status
    const router = useRouter(); // Next.js router for redirection

    // Function to refresh the access token
    const refreshAccessToken = async () => {
        try {
            const refreshToken = localStorage.getItem('refresh_token'); // Assuming refresh token is stored
            if (!refreshToken) throw new Error('No refresh token available');

            const response = await fetch('http://51.20.4.207:8000/refresh-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refresh_token: refreshToken }),
            });

            if (!response.ok) throw new Error('Failed to refresh token');

            const data = await response.json();
            localStorage.setItem('access_token', data.access_token); // Store new access token
            return data.access_token;
        } catch (error) {
            console.error('Error refreshing token:', error);
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            setModalMessage('Session expired. Please log in again.');
            setIsSuccess(false);
            setShowModal(true);
            setTimeout(() => router.push('/login'), 2000); // Redirect to login page after 2 seconds
            return null;
        }
    };

    // Generic fetch with token expiration handling
    const fetchWithAuth = async (url: string, options: RequestInit) => {
        let token = localStorage.getItem('access_token');
        const headers = {
            ...options.headers,
            Authorization: `Bearer ${token}`,
        };

        let response = await fetch(url, { ...options, headers });

        // Handle 401 Unauthorized (token expired)
        if (response.status === 401) {
            token = await refreshAccessToken();
            if (token) {
                headers.Authorization = `Bearer ${token}`;
                response = await fetch(url, { ...options, headers }); // Retry with new token
            }
        }

        return response;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetchWithAuth('http://51.20.4.207:8000/features-access', {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) throw new Error('Failed to fetch data');

                const result = await response.json();
                const fetchedFeatures = result.data.features;
                const fetchedAccessLevels = result.data.access_levels;

                setFeaturesList(fetchedFeatures);
                setAccessLevels(fetchedAccessLevels);

                const initializedSections: RoleSection[] = fetchedFeatures.map((feature: any) => {
                    const emptyPermissions: { [key: string]: boolean } = {};
                    fetchedAccessLevels.forEach((level: any) => {
                        emptyPermissions[level.access_name] = false;
                    });

                    return {
                        title: feature.feature_name,
                        permissions: emptyPermissions,
                    };
                });

                setRoleSections(initializedSections);
            } catch (error) {
                console.error('Error fetching role metadata:', error);
                setModalMessage('Failed to load role data.');
                setIsSuccess(false);
                setShowModal(true);
            }
        };

        fetchData();
    }, []);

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
        setIsSubmitting(true); // Disable the button when submission starts

        const featureIdMap = Object.fromEntries(features.map((f) => [f.feature_name, f.id]));
        const accessLevelMap = Object.fromEntries(access_levels.map((al) => [al.access_name, al.id]));

        const feature = roleSections.map((section) => {
            const access_level_id = Object.entries(section.permissions)
                .filter(([_, value]) => value)
                .map(([perm]) => accessLevelMap[perm]);

            return {
                feature_id: featureIdMap[section.title],
                access_level_id,
            };
        });

        const payload = {
            role_name: roleName,
            description,
            features: feature,
        };

        try {
            const response = await fetchWithAuth('http://51.20.4.207:8000/roles/create-role', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Failed to create role');

            const data = await response.json();
            console.log(data);
            setModalMessage('Role created successfully!');
            setIsSuccess(true);
            setShowModal(true);
            setTimeout(() => {
                setShowModal(false);
                router.push('/admin/userroles'); // Navigate to the user roles page
            }, 2000); // Close modal and navigate after 2 seconds
        } catch (error) {
            console.error('Submission error:', error);
            setModalMessage('Failed to create role.');
            setIsSuccess(false);
            setShowModal(true);
        } finally {
            setIsSubmitting(false); // Re-enable the button after submission completes
        }
    };

    const closeModal = () => {
        setShowModal(false);
    };

    return (
        <div className="w-full p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-md shadow-md">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Create Role</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label
                            htmlFor="roleName"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Role Name*
                        </label>
                        <input
                            type="text"
                            id="roleName"
                            value={roleName}
                            onChange={(e) => setRoleName(e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Role Name"
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="description"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Description
                        </label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                        />
                    ))}
                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting} // Disable button when submitting
                            className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                        >
                            {isSubmitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Modal for notifications */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
                        <h3 className={`text-lg font-semibold ${isSuccess ? 'text-green-600' : 'text-red-600'} dark:${isSuccess ? 'text-green-400' : 'text-red-400'
                            }`}>
                            {isSuccess ? 'Success' : 'Error'}
                        </h3>
                        <p className="mt-2 text-gray-700 dark:text-gray-300">{modalMessage}</p>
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
        </div>
    );
};

export default EditRole;