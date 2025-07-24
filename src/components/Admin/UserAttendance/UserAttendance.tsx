'use client';
import React, { useState, useEffect } from 'react';

interface AttendanceRecord {
    id: number;
    date: string;
    clockIn: string;
    clockOut: string;
    workingHours: string;
    applyWavier: string;
    status: 'Approved' | 'Reject';
}

interface User {
    name: string;
    phone: string;
    designation: string;
    reported_to: {
        name: string;
        avatar: string;
    };
    avatar_initials: string;
    circle: string;
}

const AttendanceRecordPage: React.FC = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);

    const user: User = {
        name: "Vishal Kumar",
        phone: "+91 67686-52551",
        designation: "Technical",
        reported_to: {
            name: "Raghav Menon",
            avatar: "/api/placeholder/22/21"
        },
        avatar_initials: "VK",
        circle: "Circle-HP"
    };

    useEffect(() => {
        // Mock Attendance Data
        const mockAttendanceData: AttendanceRecord[] = [
            {
                id: 1,
                date: '01-05-25',
                clockIn: '09:30 AM',
                clockOut: '06:30 PM',
                workingHours: '9 Hours',
                applyWavier: 'Apply Wavier',
                status: 'Approved'
            },
            {
                id: 2,
                date: '02-05-25',
                clockIn: '09:40 AM',
                clockOut: '07:00 PM',
                workingHours: '9 Hours',
                applyWavier: 'Apply Wavier',
                status: 'Approved'
            },
            {
                id: 3,
                date: '05-05-25',
                clockIn: '09:44 AM',
                clockOut: '00:00',
                workingHours: '00:00 Hours',
                applyWavier: 'Forget to mark evening attendance',
                status: 'Reject'
            },
            {
                id: 4,
                date: '06-05-25',
                clockIn: '09:30 AM',
                clockOut: '06:30 PM',
                workingHours: '9 Hours',
                applyWavier: 'Apply Wavier',
                status: 'Approved'
            },
            {
                id: 5,
                date: '01-05-25',
                clockIn: '09:30 AM',
                clockOut: '06:30 PM',
                workingHours: '9 Hours',
                applyWavier: 'Apply Wavier',
                status: 'Approved'
            },
            {
                id: 6,
                date: '02-05-25',
                clockIn: '09:40 AM',
                clockOut: '07:00 PM',
                workingHours: '9 Hours',
                applyWavier: 'Apply Wavier',
                status: 'Approved'
            },
            {
                id: 7,
                date: '05-05-25',
                clockIn: '09:44 AM',
                clockOut: '00:00',
                workingHours: '00:00 Hours',
                applyWavier: 'Forget to mark evening attendance',
                status: 'Reject'
            },
            {
                id: 8,
                date: '06-05-25',
                clockIn: '09:30 AM',
                clockOut: '06:30 PM',
                workingHours: '9 Hours',
                applyWavier: 'Apply Wavier',
                status: 'Approved'
            }
        ];

        setAttendanceData(mockAttendanceData);
    }, []);

    const totalEntries = 20; // As shown in the screenshot
    const startEntry = (currentPage - 1) * itemsPerPage + 1;
    const endEntry = Math.min(currentPage * itemsPerPage, totalEntries);

    return (
        <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-2 px-4 pt-4">
                <div className="flex items-center space-x-2">
                    <div className="relative">
                        <button className="flex items-center space-x-2 text-xl font-semibold text-gray-900 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300">
                            <span>Attendance Record</span>
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                        <span>Mark Attendance</span>
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                    </button>
                    <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Profile Section */}
            <div className="border border-gray-200 p-5 mb-1 mx-4">
                <div className="flex justify-between">
                    {/* Left Profile Section */}
                    <div className="flex flex-col">
                        <div className="flex items-start gap-3">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-xl font-semibold text-blue-800">
                                {user.avatar_initials}
                            </div>
                            <div>
                                <h4 className="text-xl font-semibold text-[#071c50] mb-1">{user.name}</h4>
                                <p className="text-gray-500 text-base opacity-50">{user.phone}</p>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-5">
                            <a href="#" className="text-[#7d9be7] font-semibold text-sm underline">Edit</a>
                            <a href="#" className="text-[#7d9be7] font-semibold text-sm">{user.circle}</a>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-px bg-[#e5edf9] mx-20"></div>

                    {/* Right Profile Section */}
                    <div className="flex flex-col text-[#071c50]">
                        <h4 className="text-base font-semibold mb-4">Current Status</h4>

                        <div className="space-y-4">
                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Designation</span>
                                <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-lg">{user.designation}</span>
                            </div>

                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Reported to</span>
                                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                                    <div className="w-5 h-5 bg-gray-300 rounded-full overflow-hidden">
                                        <img src={user.reported_to.avatar} alt="Profile" className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-sm font-semibold">{user.reported_to.name}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Date</span>
                                <span className="text-sm font-light bg-gray-100 px-3 py-1 rounded-lg">📅 April 17, 2025</span>
                            </div>

                            <div className="flex items-center gap-8">
                                <span className="text-sm font-normal w-24">Status</span>
                                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance Table Section */}
            <div className="mx-4 border border-gray-200 rounded-lg bg-white">
                {/* Table */}
                <div className="overflow-x-auto px-4">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-100 border-b border-gray-200">
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 flex items-center space-x-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span>Date</span>
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Clock In</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Clock Out</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Working Hours</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">
                                    <div className="flex items-center space-x-2">
                                        <span>Apply Wavier</span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </th>
                                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {attendanceData.map((record, index) => (
                                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.date}</td>
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.clockIn}</td>
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.clockOut}</td>
                                    <td className="py-4 px-6 text-sm text-gray-900">{record.workingHours}</td>
                                    <td className="py-4 px-6 text-sm text-gray-600">{record.applyWavier}</td>
                                    <td className="py-4 px-6">
                                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${record.status === 'Approved'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                            }`}>
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                        Showing results {startEntry}-{endEntry} of {totalEntries} Entries
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <select
                                value={itemsPerPage}
                                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                                disabled={currentPage === 1}
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setCurrentPage(currentPage + 1)}
                                className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceRecordPage;