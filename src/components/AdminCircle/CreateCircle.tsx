'use client';
import React, { useState } from "react";
import Link from "next/link";

const CreateCircle: React.FC = () => {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccess(null);

        const token = localStorage.getItem("access_token");

        try {
            const response = await fetch("http://69.62.85.16:8000/circle/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
                body: JSON.stringify({ code, name }),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error("Unauthorized: Please log in again");
                }
                throw new Error("Failed to create circle");
            }

            const result = await response.json();
            setSuccess("Circle created successfully!");
            setCode("");
            setName("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 bg-white min-h-screen">
            <h1 className="text-lg font-medium text-gray-900 mb-4 border-b-2 border-yellow-500 w-fit">
                Add your Circle
            </h1>
            <form onSubmit={handleSubmit} className="flex items-center space-x-4 mb-6">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
                            Code
                        </label>
                        <input
                            type="text"
                            id="code"
                            placeholder="HR"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-blue-300"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="circle" className="block text-sm font-medium text-gray-700 mb-1">
                            Circle
                        </label>
                        <input
                            type="text"
                            id="circle"
                            placeholder="Enter Circle"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-blue-300"
                            required
                        />
                    </div>
                </div>
                <div className="flex space-x-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`px-4 py-2 bg-gradient-to-r from-blue-400 to-blue-600 text-white rounded-md hover:from-blue-500 hover:to-blue-700 ${isLoading ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        {isLoading ? "Submitting..." : "Submit"}
                    </button>
                    <Link
                        href="http://localhost:3000/admin/project"
                        className="px-4 py-2 border border-blue-300 text-blue-500 rounded-md hover:bg-blue-50"
                    >
                        Add New Project
                    </Link>
                </div>
            </form>
            {error && <p className="text-red-500 mt-4">{error}</p>}
            {success && <p className="text-green-500 mt-4">{success}</p>}
        </div>
    );
};

export default CreateCircle;