'use client';
import React, { useState, useEffect } from "react";

interface ReimbursementRecord {
    id: number;
    date: string;
    employee_name: string;
    site_id: string;
    amount: number;
    approved_amount: number;
    description: string;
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

interface ClaimForm {
    date: string;
    circle: string;
    project: string;
    site_id: string;
    expense_type: string;
    traveling_with: string;
    from: string;
    to: string;
    amount: string;
    remarks: string;
}

const ReimbursementAnimatedPanel: React.FC = () => {
    const [reimbursementRecords, setReimbursementRecords] = useState<ReimbursementRecord[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [claimForm, setClaimForm] = useState<ClaimForm>({
        date: '15/07/2025',
        circle: 'PUNJAB',
        project: 'NOKIA-PB-JIO-RF',
        site_id: 'BY3SEPPB1',
        expense_type: 'Traveling',
        traveling_with: '',
        from: '',
        to: '',
        amount: '0',
        remarks: ''
    });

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
        const mockData: ReimbursementRecord[] = [
            { id: 1, date: "01-05-25", employee_name: "Akshay", site_id: "NOKIA-HR-JIO-RF", amount: 100, approved_amount: 100, description: "Done" },
            { id: 2, date: "02-05-25", employee_name: "Akhil", site_id: "ERIC-HP-AIR-5G", amount: 250, approved_amount: 250, description: "Visit" },
            { id: 3, date: "05-05-25", employee_name: "Jaspal", site_id: "NOKIA-HR-JIO-RF", amount: 300, approved_amount: 250, description: "Material Visit to Shimla" },
            { id: 4, date: "06-05-25", employee_name: "Aashish", site_id: "ERIC-HP-AIR-5G", amount: 150, approved_amount: 120, description: "Done" },
            { id: 5, date: "01-05-25", employee_name: "Simar", site_id: "NOKIA-HR-JIO-RF", amount: 100, approved_amount: 100, description: "Installation Done" },
            { id: 6, date: "02-05-25", employee_name: "Samit", site_id: "ERIC-HP-AIR-5G", amount: 165, approved_amount: 150, description: "Survey Done" },
            { id: 7, date: "05-05-25", employee_name: "Amit", site_id: "NOKIA-HR-JIO-RF", amount: 400, approved_amount: 350, description: "Visit" },
            { id: 8, date: "06-05-25", employee_name: "Rohan", site_id: "ERIC-HP-AIR-5G", amount: 500, approved_amount: 400, description: "Done" }
        ];
        setReimbursementRecords(mockData);
    }, []);

    const totalPages = Math.ceil(reimbursementRecords.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, reimbursementRecords.length);
    const currentRecords = reimbursementRecords.slice(startIndex, endIndex);

    const handleEmployeeClick = () => {
        setIsPanelOpen(true);
    };

    const handleClosePanel = () => {
        setIsPanelOpen(false);
    };

    const handleFormChange = (field: keyof ClaimForm, value: string) => {
        setClaimForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const getSiteIdColor = (siteId: string) => {
        return siteId.includes('ERIC-HP-AIR-5G') ? 'text-blue-600' : 'text-gray-600';
    };

    return (
        <div className="relative bg-white min-h-screen overflow-hidden" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {/* Overlay */}
            {isPanelOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
                    onClick={handleClosePanel}
                />
            )}

            {/* Main Content */}
            <div className="w-full">
                {/* Header */}
                <div className="flex justify-between items-center mb-2 px-4 pt-4">
                    <div className="flex items-center">
                        <select className="text-2xl font-medium bg-transparent border-none outline-none cursor-pointer text-black">
                            <option>Reimbursement List</option>
                            <option>Reimbursement</option>
                        </select>
                        <svg className="w-4 h-4 ml-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleEmployeeClick}
                            className="px-6 py-2 bg-[#F7AC25] text-white font-medium text-sm rounded-md hover:bg-[#E8993F] flex items-center gap-2"
                        >
                            Add New Claim
                            <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                                <span className="text-[#F7AC25] text-xs font-bold">+</span>
                            </div>
                        </button>
                        <button className="p-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-100">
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

                {/* Table Container */}
                <div className="border border-gray-200 mx-4">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                    <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
                                    </svg>
                                </th>
                                <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">Date</th>
                                <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">Employee Name</th>
                                <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">Site ID</th>
                                <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">Amount</th>
                                <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 border-b border-gray-200">Approved Amount</th>
                                <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                    <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                    </svg>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentRecords.map((record) => (
                                <tr
                                    key={record.id}
                                    className="border-b border-gray-200 hover:bg-gray-50 h-11 cursor-pointer"
                                    onClick={handleEmployeeClick}
                                >
                                    <td className="px-4 py-3"></td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{record.date}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{record.employee_name}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <span className={getSiteIdColor(record.site_id)}>
                                            {record.site_id}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{record.amount}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{record.approved_amount}</td>
                                    <td className="px-4 py-3"></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Table Footer */}
                    <div className="flex justify-between items-center p-4 bg-white">
                        <div className="text-sm text-gray-600">
                            Showing results {startIndex + 1}-{endIndex} of {reimbursementRecords.length} entries
                        </div>
                    </div>
                </div>
            </div>

            {/* Slide-out Panel */}
            <div className={`fixed top-0 right-0 h-full w-96 bg-white border-l border-gray-200 shadow-lg z-50 transform transition-transform duration-300 ${isPanelOpen ? 'translate-x-0' : 'translate-x-full'
                }`}>
                {/* Panel Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-blue-600">Create Claim</h3>
                    <button
                        onClick={handleClosePanel}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Panel Content */}
                <div className="p-4 space-y-4 overflow-y-auto h-full pb-20">
                    {/* Date Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={claimForm.date}
                                onChange={(e) => handleFormChange('date', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <svg className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>

                    {/* Circle Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Circle</label>
                        <input
                            type="text"
                            value={claimForm.circle}
                            onChange={(e) => handleFormChange('circle', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Project Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                        <input
                            type="text"
                            value={claimForm.project}
                            onChange={(e) => handleFormChange('project', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Site ID Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Site ID</label>
                        <input
                            type="text"
                            value={claimForm.site_id}
                            onChange={(e) => handleFormChange('site_id', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Expense Type Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Expense Type</label>
                        <div className="relative">
                            <select
                                value={claimForm.expense_type}
                                onChange={(e) => handleFormChange('expense_type', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                            >
                                <option value="Traveling">Traveling</option>
                                <option value="Food">Food</option>
                                <option value="Hotel">Hotel</option>
                            </select>
                            <svg className="absolute right-3 top-2.5 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    {/* Traveling With Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Traveling With</label>
                        <input
                            type="text"
                            placeholder="Enter Name"
                            value={claimForm.traveling_with}
                            onChange={(e) => handleFormChange('traveling_with', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* From Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                        <input
                            type="text"
                            placeholder="Location from Where"
                            value={claimForm.from}
                            onChange={(e) => handleFormChange('from', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* To Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                        <input
                            type="text"
                            placeholder="Location Where To"
                            value={claimForm.to}
                            onChange={(e) => handleFormChange('to', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Amount Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={claimForm.amount}
                                onChange={(e) => handleFormChange('amount', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div className="absolute right-3 top-2.5 flex gap-2">
                                <button className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center">
                                    <span className="text-xs">○</span>
                                </button>
                                <button className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center">
                                    <span className="text-xs">+</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Remarks Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                        <textarea
                            placeholder="Enter Remarks"
                            value={claimForm.remarks}
                            onChange={(e) => handleFormChange('remarks', e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                            Submit Claim
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReimbursementAnimatedPanel;