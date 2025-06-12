'use client';
import React, { useState, useEffect } from "react";
import Link from "next/link";

const CreateSite: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [circles, setCircles] = useState<{ id: number; code: string; name: string }[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);
    };

    useEffect(() => {
        const fetchCircles = async () => {
            setIsLoading(true);
            setError(null);

            const token = localStorage.getItem("access_token");

            try {
                const response = await fetch("http://69.62.85.16:8000/circle/all", {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token && { Authorization: `Bearer ${token}` }),
                    },
                });

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error("Unauthorized: Please log in again");
                    }
                    throw new Error("Failed to fetch circles");
                }

                const result = await response.json();
                if (result.success && result.code === 200) {
                    const activeCircles = result.data.circles
                        .filter((circle: any) => circle.is_active === 1)
                        .map((circle: any) => ({
                            id: circle.id,
                            code: circle.code,
                            name: circle.name,
                        }));
                    setCircles(activeCircles);
                } else {
                    throw new Error(result.message || "Failed to fetch circles");
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "An error occurred");
            } finally {
                setIsLoading(false);
            }
        };

        fetchCircles();
    }, []);

    return (
        <div className="container mx-auto p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Site ID</h1>
                <div className="flex space-x-2">
                    <button
                        onClick={toggleModal}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-md flex items-center space-x-2"
                    >
                        <span>NEW</span>
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                    </button>
                    <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2">
                        <span>Add Filter</span>
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Modal for NEW Button */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Create New</h2>
                        <div className="space-y-4">
                            <Link
                                href="/admin/circle"
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
                            >
                                Create Circle
                            </Link>
                            <Link
                                href="/admin/project"
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
                            >
                                Create Project
                            </Link>
                            <Link
                                href="/admin/site/create"
                                className="w-full py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-md block text-center"
                            >
                                Create Site ID
                            </Link>
                        </div>
                        <button
                            onClick={toggleModal}
                            className="mt-4 w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Add Button Section */}
            <div className="mb-4">
                <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                    Add your Circle
                </button>
            </div>

            {/* Filter Section */}
            <div className="flex items-center space-x-4 mb-6">
                <div className="flex-1">
                    <label htmlFor="circle" className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">
                        Circle
                    </label>
                    <select
                        id="circle"
                        className="p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        disabled={isLoading || !!error}
                    >
                        {isLoading && <option>Loading...</option>}
                        {!isLoading && error && <option>Error loading circles</option>}
                        {!isLoading && !error && circles.length === 0 && <option>No circles available</option>}
                        {!isLoading &&
                            !error &&
                            circles.map((circle) => (
                                <option key={circle.id} value={circle.code}>
                                    {circle.name} ({circle.code})
                                </option>
                            ))}
                    </select>
                </div>
                <div className="flex-1">
                    <label htmlFor="project" className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">
                        Project
                    </label>
                    <select
                        id="project"
                        className="p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        disabled
                    >
                        <option>No projects available</option>
                    </select>
                </div>
            </div>

            {/* Error Message */}
            {error && <p className="text-red-500 mb-4">{error}</p>}
        </div>
    );
};

export default CreateSite;