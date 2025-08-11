'use client';
import React, { useState, useEffect, useRef } from 'react';
import PermissionSection from './UserRoles';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface RoleSection {
    title: string;
    permissions: { [key: string]: boolean };
}

const EditRole: React.FC = () => {
    const { data: session, status: sessionStatus } = useSession();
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

    const BASE_URL = "http://69.62.85.16:8000/";

    // Refs for click-outside functionality
    const modalRef = useRef<HTMLDivElement>(null);

    // Shimmer Components
    const ShimmerInput = () => (
        <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full animate-pulse"></div>
        </div>
    );

    const ShimmerTextarea = () => (
        <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 animate-pulse"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded w-full animate-pulse"></div>
        </div>
    );

    const ShimmerPermissionSection = () => (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4 animate-pulse">
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
            <div className="grid grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                        <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </div>
                ))}
            </div>
        </div>
    );

    const ShimmerButtons = () => (
        <div className="flex justify-end space-x-4">
            <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-20 animate-pulse"></div>
            <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
        </div>
    );

    // Click outside functionality for modal
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (modalRef.current && !modalRef.current.contains(target) && showModal) {
                closeModal();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showModal]);

    // Handle Escape key to close modal
    useEffect(() => {
        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && showModal) {
                closeModal();
            }
        };

        document.addEventListener('keydown', handleEscapeKey);
        return () => {
            document.removeEventListener('keydown', handleEscapeKey);
        };
    }, [showModal]);

    // Fetch with NextAuth token
    const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
        if (sessionStatus === "loading" || !session) {
            throw new Error("Authentication required");
        }

        const token = session.accessToken;
        const headers = {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        };

        const response = await fetch(url, { ...options, headers });

        if (response.status === 401) {
            setModalMessage("Session expired. Please log in again.");
            setIsSuccess(false);
            setShowModal(true);
            setTimeout(() => router.push("/"), 2000);
            throw new Error("Unauthorized");
        }

        return response;
    };

    useEffect(() => {
        const fetchData = async () => {
            if (sessionStatus === "loading" || !session) return;

            setLoading(true);
            try {
                const response = await fetchWithAuth(`${BASE_URL}features-access`);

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

                const roleQuery = searchParams ? searchParams.get('role') : null;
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

        if (sessionStatus === "authenticated" && session) {
            fetchData();
        }
    }, [sessionStatus, session, searchParams]);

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

        if (sessionStatus === "loading" || !session) {
            setModalMessage("Please wait for authentication.");
            setIsSuccess(false);
            setShowModal(true);
            return;
        }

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
                is_active: isActive,
                access: access,
                access_level_id: accessLevelIds,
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
                ? `${BASE_URL}roles/${roleId}`
                : `${BASE_URL}roles/create-role`;
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetchWithAuth(url, {
                method,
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

    // Loading state for session
    if (sessionStatus === "loading") {
        return (
            <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading session...</p>
                </div>
            </div>
        );
    }

    // Unauthenticated state
    if (sessionStatus === "unauthenticated") {
        return (
            <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Authentication Required</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">Please log in to access this page.</p>
                    <button
                        onClick={() => router.push("/")}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen justify-items-start justify-start bg-white dark:bg-gray-900 p-4">
                {/* Header Shimmer */}
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-4 animate-pulse"></div>

                <div className="w-[75%] bg-white dark:bg-gray-800">
                    <div className="space-y-6">
                        {/* Role Name Input Shimmer */}
                        <ShimmerInput />

                        {/* Description Textarea Shimmer */}
                        <ShimmerTextarea />

                        {/* Permission Sections Shimmer */}
                        {Array.from({ length: 4 }).map((_, index) => (
                            <ShimmerPermissionSection key={`permission-shimmer-${index}`} />
                        ))}

                        {/* Action Buttons Shimmer */}
                        <ShimmerButtons />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen justify-items-start justify-start bg-white dark:bg-gray-900 p-4">
            {/* Success/Error Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div
                        ref={modalRef}
                        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full transform transition-all duration-300"
                    >
                        <h3 className={`text-lg font-semibold ${isSuccess ? 'text-green-600' : 'text-red-600'} dark:${isSuccess ? 'text-green-400' : 'text-red-400'}`}>
                            {isSuccess ? 'Success' : 'Error'}
                        </h3>
                        <p className="mt-2 text-gray-700 dark:text-gray-300">{modalMessage || 'An error occurred.'}</p>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <h2 className="relative text-md text-[#000] dark:text-gray-100 mb-4 after:content-[''] after:absolute after:bottom-[-2px] after:left-[28%] after:-translate-x-1/2 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
                {isEditing ? 'Edit Role' : 'Create Role'}
            </h2>

            <div className="w-[75%] bg-white dark:bg-gray-800">
                {/* Submission Loading Overlay */}
                {isSubmitting && (
                    <div className="absolute inset-0 bg-white bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
                        <div className="flex flex-col items-center">
                            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-gray-600 dark:text-gray-400">
                                {isEditing ? 'Updating Role...' : 'Creating Role...'}
                            </p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 relative">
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
                            className={`w-full p-1 px-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                            className={`w-full px-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                            className={`px-4 py-2 bg-gray-200 dark:bg-gray-600 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors duration-200 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => router.push('/admin/userroles')}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                                    Cancel
                                </div>
                            ) : (
                                'Cancel'
                            )}
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`px-4 py-2 bg-blue-600 text-sm text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors duration-200 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-1">
                                    <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                                    {isEditing ? 'Updating...' : 'Saving...'}
                                </div>
                            ) : (
                                isEditing ? 'Update' : 'Save'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditRole;