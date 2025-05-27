'use client';
import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { useRouter } from 'next/navigation';

const UserPage: React.FC = () => {
    const [circle, setCircle] = useState('');
    const [project, setProject] = useState('');
    const [siteId, setSiteId] = useState('');
    const [activity, setActivity] = useState('');
    const [remarks, setRemarks] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [directionsResponse, setDirectionsResponse] = useState<any>(null);
    const [endActivity, setEndActivity] = useState(false);
    const [allFieldsFilled, setAllFieldsFilled] = useState(false);
    const [showNextActivityButton, setShowNextActivityButton] = useState(false);
    const [showLogoutButton, setShowLogoutButton] = useState(true);
    const [circleOptions, setCircleOptions] = useState<string[]>(['Circle 1', 'Circle 2', 'Circle 3']);
    const [projectOptions, setProjectOptions] = useState<string[]>(['Project 1', 'Project 2', 'Project 3']);
    const [siteIdOptions, setSiteIdOptions] = useState<string[]>(['Site 1', 'Site 2', 'Site 3']);
    const [activityOptions, setActivityOptions] = useState<string[]>(['Activity 1', 'Activity 2', 'Activity 3']);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMessage, setModalMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(true);
    const router = useRouter();

    const mapContainerStyle = {
        width: '100%',
        height: '400px',
    };
    const defaultCenter = {
        lat: 28.6139,
        lng: 77.2090,
    };

    // Refresh access token
    const refreshAccessToken = async () => {
        try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) throw new Error('No refresh token available');

            const response = await fetch('http://51.20.4.207:8000/refresh-token', {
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

    // Fetch with authentication
    const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
        let token = localStorage.getItem('access_token');
        const headers = { ...options.headers, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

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

    // Fetch dropdown options
    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const response = await fetchWithAuth('http://51.20.4.207:8000/employee/all?page=1&page_size=10');

                if (!response.ok) {
                    throw new Error('Failed to fetch employee data');
                }

                const result = await response.json();
                if (result.success && result.data.employees) {
                    const employees = result.data.employees;
                    const circles = Array.from(new Set(employees.map((emp: any) => emp.job_details.circle))).filter(Boolean) as string[];
                    const branches = Array.from(new Set(employees.map((emp: any) => emp.job_details.branch))).filter(Boolean) as string[];
                    const departments = Array.from(new Set(employees.map((emp: any) => emp.job_details.department))).filter(Boolean) as string[];
                    const divisions = Array.from(new Set(employees.map((emp: any) => emp.job_details.division))).filter(Boolean) as string[];
                    setCircleOptions(circles.length > 0 ? circles : ['Circle 1', 'Circle 2', 'Circle 3']);
                    setProjectOptions(departments.length > 0 ? departments : ['Project 1', 'Project 2', 'Project 3']);
                    setSiteIdOptions(branches.length > 0 ? branches : ['Site 1', 'Site 2', 'Site 3']);
                    setActivityOptions(divisions.length > 0 ? divisions : ['Activity 1', 'Activity 2', 'Activity 3']);
                } else {
                    setModalMessage('Failed to fetch dropdown options.');
                    setIsSuccess(false);
                    setShowModal(true);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                setModalMessage('Error fetching data from API.');
                setIsSuccess(false);
                setShowModal(true);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    // Check if all fields are filled
    useEffect(() => {
        if (circle && project && siteId && activity) {
            setAllFieldsFilled(true);
        } else {
            setAllFieldsFilled(false);
        }
    }, [circle, project, siteId, activity]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        setEndActivity(true);
        setShowNextActivityButton(false);
        setShowLogoutButton(false);
    };

    const handleNextActivity = () => {
        setSubmitted(false);
        setEndActivity(false);
        setCircle('');
        setProject('');
        setSiteId('');
        setActivity('');
        setRemarks('');
        setShowNextActivityButton(false);
    };

    const handleEndActivity = () => {
        setShowNextActivityButton(true);
        setShowLogoutButton(true);
    };

    const closeModal = () => {
        setShowModal(false);
    };

    if (isLoading) return <div className="text-gray-700 dark:text-gray-300">Loading...</div>;

    return (
        <div className="rounded-[10px] border border-stroke bg-white dark:border-dark-3 dark:bg-gray-dark dark:shadow-card shadow-1">
            {/* Modal for Errors/Success */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-sm w-full">
                        <h3
                            className={`text-lg font-semibold ${isSuccess ? 'text-green-600' : 'text-red-600'} dark:${isSuccess ? 'text-green-400' : 'text-red-400'}`}
                        >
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

            {/* Main Content */}
            <div className="border-b border-stroke px-6.5 py-4 dark:border-dark-3">
                <h3 className="font-semibold text-dark dark:text-white">User Form</h3>

                {/* Form Section */}
                {!submitted ? (
                    <form onSubmit={handleSubmit}>
                        {/* Circle Dropdown */}
                        <div className="mb-4">
                            <label htmlFor="circle" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Enter Circle
                            </label>
                            <select
                                id="circle"
                                value={circle}
                                onChange={(e) => setCircle(e.target.value)}
                                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-dark-500 dark:text-gray-300"
                            >
                                <option value="">Select Circle</option>
                                {circleOptions.map((option, index) => (
                                    <option key={index} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Project Dropdown */}
                        <div className="mb-4">
                            <label htmlFor="project" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Enter Project
                            </label>
                            <select
                                id="project"
                                value={project}
                                onChange={(e) => setProject(e.target.value)}
                                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-dark-500 dark:text-gray-300"
                            >
                                <option value="">Select Project</option>
                                {projectOptions.map((option, index) => (
                                    <option key={index} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Site ID Dropdown */}
                        <div className="mb-4">
                            <label htmlFor="siteId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Enter Site ID
                            </label>
                            <select
                                id="siteId"
                                value={siteId}
                                onChange={(e) => setSiteId(e.target.value)}
                                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-dark-500 dark:text-gray-300"
                            >
                                <option value="">Select Site ID</option>
                                {siteIdOptions.map((option, index) => (
                                    <option key={index} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Activity Dropdown */}
                        <div className="mb-4">
                            <label htmlFor="activity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Enter Activity
                            </label>
                            <select
                                id="activity"
                                value={activity}
                                onChange={(e) => setActivity(e.target.value)}
                                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-dark-500 dark:text-gray-300"
                            >
                                <option value="">Select Activity</option>
                                {activityOptions.map((option, index) => (
                                    <option key={index} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Remarks Input */}
                        <div className="mb-4">
                            <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Remarks (If any)
                            </label>
                            <textarea
                                id="remarks"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                rows={3}
                                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-dark-500 dark:text-gray-300"
                                placeholder="Enter any remarks here..."
                            ></textarea>
                        </div>

                        {/* Submit Button */}
                        <div className="mt-6">
                            <button
                                type="submit"
                                disabled={!allFieldsFilled}
                                className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${allFieldsFilled ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                            >
                                Submit
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className='mt-4'>
                        <h4 className="font-semibold text-gray-700 dark:text-gray-300">Summary:</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Circle: {circle}, Project: {project}, Site ID: {siteId}, Activity: {activity}, Remarks: {remarks}
                        </p>
                    </div>
                )}

                {/* Logout Button */}
                {showLogoutButton && (
                    <div className="mt-4">
                        <button
                            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                            End Day / Log Out
                        </button>
                    </div>
                )}
            </div>

            {/* Map Route Display Box and Buttons */}
            {submitted && (
                <div className="mt-6 bg-gray-100 p-4 rounded-md shadow-sm dark:bg-gray-800">
                    <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300">Map Route Display:</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Route from New Delhi to Gurugram:</p>

                    <LoadScript googleMapsApiKey="YOUR_GOOGLE_MAPS_API_KEY">
                        <GoogleMap mapContainerStyle={mapContainerStyle} zoom={10} center={defaultCenter}>
                            <Marker position={{ lat: 28.6139, lng: 77.2090 }} />
                            <Marker position={{ lat: 28.4595, lng: 77.0266 }} />
                        </GoogleMap>
                    </LoadScript>

                    <div className="mt-6 flex justify-between">
                        <button
                            onClick={handleEndActivity}
                            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${endActivity ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-${endActivity ? 'red' : 'green'}-500`}
                        >
                            {endActivity ? 'End Activity' : 'Next Activity'}
                        </button>

                        {showNextActivityButton && (
                            <button
                                onClick={handleNextActivity}
                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                                Next Activity
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserPage;