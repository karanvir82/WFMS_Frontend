'use client';
import React, { useState, useEffect } from "react";

interface ReimbursementRecord {
    id: number;
    date: string;
    payment_status: 'Paid & Closed' | 'Approved' | 'Pending' | 'Rejected';
    site_id: string;
    expense_type: string;
    description: string;
    amount: number;
    approved_amount: number;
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

type SortField = 'date' | 'payment_status' | 'site_id' | 'expense_type' | 'description' | 'amount' | 'approved_amount';

const ReimbursementProfilePage: React.FC = () => {
    const [reimbursementRecords, setReimbursementRecords] = useState<ReimbursementRecord[]>([]);
    const [sortField, setSortField] = useState<SortField>('date');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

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
            { id: 1, date: "01-05-25", payment_status: "Paid & Closed", site_id: "NOKIA-HR-JIO-RF", expense_type: "Traveling", description: "Done", amount: 100, approved_amount: 100 },
            { id: 2, date: "02-05-25", payment_status: "Approved", site_id: "ERIC-HP-AIR-5G", expense_type: "Food", description: "Visit", amount: 250, approved_amount: 250 },
            { id: 3, date: "05-05-25", payment_status: "Pending", site_id: "NOKIA-HR-JIO-RF", expense_type: "Hotel", description: "Material Visit to Shimla", amount: 300, approved_amount: 250 },
            { id: 4, date: "06-05-25", payment_status: "Rejected", site_id: "ERIC-HP-AIR-5G", expense_type: "Food", description: "Done", amount: 150, approved_amount: 120 },
            { id: 5, date: "01-05-25", payment_status: "Pending", site_id: "NOKIA-HR-JIO-RF", expense_type: "Traveling", description: "Installation Done", amount: 100, approved_amount: 100 },
            { id: 6, date: "02-05-25", payment_status: "Rejected", site_id: "ERIC-HP-AIR-5G", expense_type: "Food", description: "Survey Done", amount: 165, approved_amount: 150 },
            { id: 7, date: "05-05-25", payment_status: "Approved", site_id: "NOKIA-HR-JIO-RF", expense_type: "Traveling", description: "Visit", amount: 400, approved_amount: 350 },
            { id: 8, date: "06-05-25", payment_status: "Rejected", site_id: "ERIC-HP-AIR-5G", expense_type: "Hotel", description: "Done", amount: 500, approved_amount: 400 }
        ];
        setReimbursementRecords(mockData);
    }, []);

    const totalPages = Math.ceil(reimbursementRecords.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, reimbursementRecords.length);
    const currentRecords = reimbursementRecords.slice(startIndex, endIndex);

    const handleSort = (field: SortField) => {
        setSortField(field);
    };

    const getStatusBadge = (status: string) => {
        const baseClasses = "px-2 py-1 rounded text-xs font-medium";
        switch (status) {
            case 'Paid & Closed':
                return `${baseClasses} bg-green-100 text-green-600`;
            case 'Approved':
                return `${baseClasses} bg-blue-100 text-blue-600`;
            case 'Pending':
                return `${baseClasses} bg-orange-100 text-orange-600`;
            case 'Rejected':
                return `${baseClasses} bg-red-100 text-red-600`;
            default:
                return `${baseClasses} bg-gray-100 text-gray-600`;
        }
    };

    const getSiteIdColor = (siteId: string) => {
        return siteId.includes('ERIC-HP-AIR-5G') ? 'text-blue-600' : 'text-gray-600';
    };

    return (
        <div className="relative bg-white min-h-screen" style={{ fontFamily: 'Poppins, sans-serif' }}>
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
                    <button className="px-6 py-2 bg-[#F7AC25] text-white font-medium text-sm rounded-md hover:bg-[#E8993F] flex items-center gap-2">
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
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('date')}>
                                <div className="flex items-center gap-1">
                                    <span>Date</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('payment_status')}>
                                <div className="flex items-center gap-1">
                                    <span>Payment Status</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('site_id')}>
                                <div className="flex items-center gap-1">
                                    <span>Site ID</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('expense_type')}>
                                <div className="flex items-center gap-1">
                                    <span>Expense Type</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('description')}>
                                <div className="flex items-center gap-1">
                                    <span>Description</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('amount')}>
                                <div className="flex items-center gap-1">
                                    <span>Amount</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200" onClick={() => handleSort('approved_amount')}>
                                <div className="flex items-center gap-1">
                                    <span>Approved Amount</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentRecords.map((record) => (
                            <tr key={record.id} className="border-b border-gray-200 hover:bg-gray-50 h-11">
                                <td className="px-4 py-3"></td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.date}</td>
                                <td className="px-4 py-3">
                                    <span className={getStatusBadge(record.payment_status)}>
                                        {record.payment_status}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span className={getSiteIdColor(record.site_id)}>
                                        {record.site_id}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.expense_type}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.description}</td>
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
                    <div className="flex items-center gap-2">
                        <select
                            value={itemsPerPage}
                            onChange={(e) => setItemsPerPage(Number(e.target.value))}
                            className="px-2 py-2 bg-[#F4F8FB] border-none rounded-md text-sm outline-none"
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                        </select>
                        <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-5 py-2 bg-[#F4F8FB] text-sm rounded-md border-none outline-none disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-5 py-2 bg-[#F4F8FB] text-sm rounded-md border-none outline-none disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReimbursementProfilePage;