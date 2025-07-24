'use client';
import React, { useState, useEffect } from "react";

interface MaterialItem {
    id: number;
    materialName: string;
    unit: string;
    materialCode: string;
    consumedQuantity: string;
}

interface SiteVisit {
    id: number;
    circle: string;
    totalSpendHours: string;
    project: string;
    siteId: string;
    activity: string;
    startTime: string;
    endTime: string;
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

interface TimeSummary {
    distance: string;
    signInTime: string;
    signOutTime: string;
    totalWorkingHours: string;
    project: string;
    siteId: string;
    type: string;
    activity: string;
    visitNumber: number;
    note: string;
}

const AttendanceDetail: React.FC = () => {
    const [materialList, setMaterialList] = useState<MaterialItem[]>([]);
    const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);
    const [timeSummary, setTimeSummary] = useState<TimeSummary | null>(null);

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
        // Mock Material Data
        const mockMaterials: MaterialItem[] = [
            { id: 1, materialName: "Cable", unit: "Meters", materialCode: "540078681", consumedQuantity: "20 meters" },
            { id: 2, materialName: "Fiber", unit: "Meters", materialCode: "540078682", consumedQuantity: "15 meters" },
            { id: 3, materialName: "Routers", unit: "Pcs.", materialCode: "540078683", consumedQuantity: "2 Pcs." },
            { id: 4, materialName: "Cable", unit: "Meters", materialCode: "540078681", consumedQuantity: "15 meters" }
        ];

        // Mock Site Visits Data
        const mockSiteVisits: SiteVisit[] = [
            { id: 1, circle: "Circle- HP", totalSpendHours: "04:40 Hours", project: "BSNL-Tower", siteId: "445213", activity: "ATP", startTime: "10:10 PM", endTime: "12:10 PM" },
            { id: 2, circle: "Circle- HP", totalSpendHours: "04:40 Hours", project: "BSNL-Tower", siteId: "445213", activity: "I&C", startTime: "10:10 PM", endTime: "12:10 PM" }
        ];

        // Mock Time Summary Data
        const mockTimeSummary: TimeSummary = {
            distance: "105 Km",
            signInTime: "09:10 am",
            signOutTime: "05:30 pm",
            totalWorkingHours: "08:40 Hours",
            project: "BSNL-Tower",
            siteId: "445213",
            type: "Survey",
            activity: "ATP",
            visitNumber: 2,
            note: "Description or remarks by Project Manager"
        };

        setMaterialList(mockMaterials);
        setSiteVisits(mockSiteVisits);
        setTimeSummary(mockTimeSummary);
    }, []);

    const handleApprove = () => {
        alert("Attendance Approved!");
    };

    const handleReject = () => {
        alert("Attendance Rejected!");
    };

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
                        </div>
                    </div>
                </div>
            </div>

            {/* Shift Details Box */}
            <div className="mx-4 p-6 border-2 border-blue-400 rounded-lg bg-white">
                <h3 className="text-lg font-bold mb-6 text-gray-900">Shift Details</h3>

                <div className="flex gap-6">
                    {/* Left Column */}
                    <div className="flex-1">
                        {/* Sites Visit Today */}
                        <div className="mb-8">
                            <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
                                <h4 className="text-base font-semibold text-blue-700">Sites Visit Today</h4>
                            </div>

                            {siteVisits.map((visit, index) => (
                                <div key={visit.id} className="mb-4 p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="bg-gray-800 text-white px-2 py-1 rounded-full text-sm font-medium w-6 h-6 flex items-center justify-center">{index + 1}</span>
                                        <span className="text-orange-500 font-medium text-sm">{visit.circle}</span>
                                    </div>

                                    <div className="grid grid-cols-6 gap-4 text-sm">
                                        <div>
                                            <div className="text-gray-600 mb-1 text-xs">Total Spend Hours</div>
                                            <div className="font-medium text-gray-900">{visit.totalSpendHours}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600 mb-1 text-xs">Project</div>
                                            <div className="font-medium text-gray-900">{visit.project}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600 mb-1 text-xs">Site ID</div>
                                            <div className="font-medium text-gray-900">{visit.siteId}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600 mb-1 text-xs">Activity</div>
                                            <div className="font-medium text-gray-900">{visit.activity}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600 mb-1 text-xs">Start Time</div>
                                            <div className="font-medium text-gray-900">{visit.startTime}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600 mb-1 text-xs">End Time</div>
                                            <div className="font-medium text-gray-900">{visit.endTime}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Material List */}
                        <div>
                            <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
                                <h4 className="text-base font-semibold text-blue-700">Material List</h4>
                            </div>
                            <p className="text-sm text-gray-600 mb-4">Description from the employee or user regarding the material use will mention in this place.</p>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Sr.No.</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Material Name</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Unit</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Material Code</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Consumed Quantity</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white">
                                        {materialList.map((item, index) => (
                                            <tr key={item.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">{index + 1}</td>
                                                <td className="px-4 py-3 text-sm text-blue-600 border-b border-gray-200">{item.materialName}</td>
                                                <td className="px-4 py-3 text-sm text-gray-600 border-b border-gray-200">{item.unit}</td>
                                                <td className="px-4 py-3 text-sm text-gray-600 border-b border-gray-200">{item.materialCode}</td>
                                                <td className="px-4 py-3 text-sm font-semibold text-blue-600 border-b border-gray-200">{item.consumedQuantity}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="w-96">
                        {/* Map */}
                        <div className="mb-4">
                            <div className="w-full h-64 bg-green-100 border border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                                <img src="/api/placeholder/400/256" alt="Map" className="w-full h-full object-cover" />
                            </div>
                        </div>

                        {/* Time Summary */}
                        {timeSummary && (
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                {/* Header */}
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-base font-semibold text-gray-900">Time Summary</h4>
                                    <span className="text-orange-500 font-medium">Circle- HP</span>
                                </div>

                                {/* Distance */}
                                <div className="mb-4">
                                    <span className="text-xl font-bold text-gray-900">{timeSummary.distance}</span>
                                    <span className="text-gray-600 ml-2">- today</span>
                                </div>

                                {/* Sign In/Out Times */}
                                <div className="space-y-3 mb-4">
                                    <div className="flex justify-between items-center">
                                        <span className="flex items-center text-sm text-gray-700">
                                            <svg className="w-4 h-4 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            Sign In Time
                                        </span>
                                        <span className="text-sm font-medium text-gray-900">{timeSummary.signInTime}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="flex items-center text-sm text-gray-700">
                                            <svg className="w-4 h-4 mr-2 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M17 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zM9.707 6.293a1 1 0 010 1.414L11.414 9H3a1 1 0 110 2h8.414l-1.707 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 00-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                            Sign Out Time
                                        </span>
                                        <span className="text-sm font-medium text-gray-900">{timeSummary.signOutTime}</span>
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="mb-4">
                                    <h5 className="text-sm font-semibold text-gray-900 mb-3">Details</h5>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Total Working Hours</span>
                                            <span className="text-gray-900">{timeSummary.totalWorkingHours}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Project</span>
                                            <span className="text-gray-900">{timeSummary.project}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Site ID</span>
                                            <span className="text-gray-900">{timeSummary.siteId}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Type</span>
                                            <span className="text-gray-900">{timeSummary.type}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Activity</span>
                                            <span className="text-gray-900">{timeSummary.activity}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Visit Number</span>
                                            <span className="text-gray-900">{timeSummary.visitNumber}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Note */}
                                <div className="mb-4">
                                    <p className="text-sm text-gray-700">
                                        <strong>Note:</strong> {timeSummary.note}
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleApprove}
                                        className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={handleReject}
                                        className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceDetail;