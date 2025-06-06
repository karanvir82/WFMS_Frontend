'use client';
import React, { useState } from "react";
import Link from "next/link";

const CreateSite: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const projects = [
        { id: 1, circle: "HR", project: "NOKIA-HR-JIO-RF", siteId: "I-HR-SIWA-ENB-9010", siteName: "Motipura" },
        { id: 2, circle: "HR", project: "NOKIA-MH-HR-GPON", siteId: "I-MUM-MUMB-FSA-0958", siteName: "BEVERLY ROYAL" },
        { id: 3, circle: "HR", project: "ERC-HP-AIR-5G", siteId: "I-HP-NCHR-ENB-9016", siteName: "Baba Nagar Kinnour" },
        { id: 4, circle: "HR", project: "NOKIA-MH-HR-GPON", siteId: "I-MUM-MUMB-FSA-0404", siteName: "Kolapatur Residency B" },
        { id: 5, circle: "HR", project: "NOKIA-MH-HR-GPON", siteId: "I-MUM-MUMB-ENB-2938", siteName: "Mahalaxmi Ind Estate" },
        { id: 6, circle: "HR", project: "RJIO-PB-HP-MDS", siteId: "I-PB-SATH-ENB-9001", siteName: "Sathiala" },
        { id: 7, circle: "HR", project: "RJIO-HP-JIO-UBR", siteId: "I-HP-MONG-ENB-6001", siteName: "Ribba" },
        { id: 8, circle: "HR", project: "RJIO-HP-JIO-SECTOR", siteId: "I-HP-KAPA-ENB-9016", siteName: "Peo" },
        { id: 9, circle: "HR", project: "RJIO-HP-JIO-SECTOR", siteId: "I-HP-KAPA-ENB-9016", siteName: "Peo" },
        { id: 10, circle: "HR", project: "RJIO-HP-JIO-SECTOR", siteId: "I-HP-KAPA-ENB-9016", siteName: "Peo" },
    ];

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen);
    };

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
                    >
                        <option>HR</option>
                    </select>
                </div>
                <div className="flex-1">
                    <label htmlFor="project" className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">
                        Project
                    </label>
                    <select
                        id="project"
                        className="p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                    >
                        <option>NOKIA-HR-JIO-RF</option>
                    </select>
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 p-4 border-b border-gray-200 dark:border-gray-700">
                    Project List
                </h2>
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-blue-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                            <th className="p-4 text-sm font-medium">Sr.No.</th>
                            <th className="p-4 text-sm font-medium">Circle</th>
                            <th className="p-4 text-sm font-medium">Projects</th>
                            <th className="p-4 text-sm font-medium">Site ID</th>
                            <th className="p-4 text-sm font-medium">Site Name</th>
                            <th className="p-4 text-sm font-medium">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {projects.map((project) => (
                            <tr key={project.id} className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="p-4 text-sm text-gray-900 dark:text-gray-100">{project.id}</td>
                                <td className="p-4 text-sm text-gray-900 dark:text-gray-100">{project.circle}</td>
                                <td className="p-4 text-sm text-gray-900 dark:text-gray-100">{project.project}</td>
                                <td className="p-4 text-sm text-gray-900 dark:text-gray-100">{project.siteId}</td>
                                <td className="p-4 text-sm text-gray-900 dark:text-gray-100">{project.siteName}</td>
                                <td className="p-4 text-sm text-gray-900 dark:text-gray-100">
                                    <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">...</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Section */}
            <div className="flex justify-between items-center mt-4 text-sm text-gray-600 dark:text-gray-400">
                <span>Showing results 1-8 of 20 Entries</span>
                <div className="space-x-2">
                    <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                        Previous
                    </button>
                    <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateSite;