import React from "react";
import Link from "next/link";

const CreateSiteID: React.FC = () => {
    return (
        <div className="container mx-auto p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Site ID Creation</h1>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="mb-4">
                    <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                        Add your Site ID
                    </button>
                </div>
                <div className="space-y-6">
                    <div>
                        <label htmlFor="circle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Circle
                        </label>
                        <input
                            type="text"
                            id="circle"
                            placeholder="Enter Circle"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Project Name
                        </label>
                        <input
                            type="text"
                            id="projectName"
                            placeholder="Enter Project Name"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="siteId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Site ID
                        </label>
                        <input
                            type="text"
                            id="siteId"
                            placeholder="Enter Site ID"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="siteName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Site Name
                        </label>
                        <input
                            type="text"
                            id="siteName"
                            placeholder="Enter Site Name"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 dark:focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Publish By</label>
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-700 dark:text-gray-300">User</span>
                            <span className="text-sm text-gray-900 dark:text-gray-100">karanveer@email.atvantiq.com</span>
                            <span className="text-sm text-gray-700 dark:text-gray-300">Admin</span>
                        </div>
                    </div>
                </div>
                <div className="flex justify-end space-x-2 mt-6">
                    <Link
                        href="/admin/site"
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </Link>
                    <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md">
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateSiteID;