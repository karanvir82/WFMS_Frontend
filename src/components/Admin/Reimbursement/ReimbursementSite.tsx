'use client';
import React, { useState, useEffect } from "react";

interface ReimbursementRecord {
    id: number;
    date: string;
    employee_name: string;
    expense_type: string;
    site_id: string;
    from: string;
    to: string;
    amount: number;
    approved_amount: number;
    claim_status: 'Pending' | 'Approved' | 'Rejected';
}

interface SiteID {
    id: number;
    site_code: string;
    active: boolean;
}

const ReimbursementSitePage: React.FC = () => {
    const [siteIDs, setSiteIDs] = useState<SiteID[]>([]);
    const [selectedSite, setSelectedSite] = useState<string>('ERIC-HP-AIR-5G');
    const [activeTab, setActiveTab] = useState<'Overview' | 'Claims'>('Overview');
    const [reimbursementRecords, setReimbursementRecords] = useState<ReimbursementRecord[]>([]);
    const [filteredRecords, setFilteredRecords] = useState<ReimbursementRecord[]>([]);

    useEffect(() => {
        const siteList: SiteID[] = [
            { id: 1, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 2, site_code: "ERIC-HP-AIR-5G", active: true },
            { id: 3, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 4, site_code: "ERIC-HP-AIR-5G", active: false },
            { id: 5, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 6, site_code: "ERIC-HP-AIR-5G", active: false },
            { id: 7, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 8, site_code: "ERIC-HP-AIR-5G", active: false },
            { id: 9, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 10, site_code: "ERIC-HP-AIR-5G", active: false },
            { id: 11, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 12, site_code: "ERIC-HP-AIR-5G", active: false },
            { id: 13, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 14, site_code: "ERIC-HP-AIR-5G", active: false },
            { id: 15, site_code: "NOKIA-HR-JIO-RF", active: false },
            { id: 16, site_code: "ERIC-HP-AIR-5G", active: false }
        ];
        setSiteIDs(siteList);

        const mockData: ReimbursementRecord[] = [
            { id: 1, date: "02-07-2025", employee_name: "Akshay", expense_type: "Traveling", site_id: "ERIC-HP-AIR-5G", from: "Panchkula", to: "Ambala", amount: 100, approved_amount: 100, claim_status: "Pending" },
            { id: 2, date: "03-07-2025", employee_name: "Akhil", expense_type: "Food", site_id: "NOKIA-HR-JIO-RF", from: "Panchkula", to: "Ambala", amount: 250, approved_amount: 250, claim_status: "Pending" },
            { id: 3, date: "04-07-2025", employee_name: "Jaspal", expense_type: "Hotel", site_id: "ERIC-HP-AIR-5G", from: "Panchkula", to: "Ambala", amount: 300, approved_amount: 250, claim_status: "Approved" },
            { id: 4, date: "06-07-2025", employee_name: "Aashish", expense_type: "Food", site_id: "NOKIA-HR-JIO-RF", from: "Panchkula", to: "Ambala", amount: 150, approved_amount: 120, claim_status: "Pending" },
            { id: 5, date: "07-07-2025", employee_name: "Simar", expense_type: "Traveling", site_id: "ERIC-HP-AIR-5G", from: "Panchkula", to: "Ambala", amount: 100, approved_amount: 100, claim_status: "Pending" },
            { id: 6, date: "08-07-2025", employee_name: "Samit", expense_type: "Food", site_id: "NOKIA-HR-JIO-RF", from: "Panchkula", to: "Ambala", amount: 165, approved_amount: 150, claim_status: "Pending" },
            { id: 7, date: "09-07-2025", employee_name: "Amit", expense_type: "Traveling", site_id: "ERIC-HP-AIR-5G", from: "Panchkula", to: "Ambala", amount: 400, approved_amount: 350, claim_status: "Pending" },
            { id: 8, date: "10-07-2025", employee_name: "Rohan", expense_type: "Hotel", site_id: "NOKIA-HR-JIO-RF", from: "Panchkula", to: "Ambala", amount: 500, approved_amount: 400, claim_status: "Pending" },
            { id: 9, date: "11-07-2025", employee_name: "Akshay", expense_type: "Traveling", site_id: "ERIC-HP-AIR-5G", from: "Panchkula", to: "Ambala", amount: 100, approved_amount: 100, claim_status: "Pending" },
            { id: 10, date: "12-07-2025", employee_name: "Akhil", expense_type: "Food", site_id: "NOKIA-HR-JIO-RF", from: "Panchkula", to: "Ambala", amount: 250, approved_amount: 250, claim_status: "Pending" },
            { id: 11, date: "13-07-2025", employee_name: "Jaspal", expense_type: "Hotel", site_id: "ERIC-HP-AIR-5G", from: "Panchkula", to: "Ambala", amount: 300, approved_amount: 250, claim_status: "Approved" },
            { id: 12, date: "14-07-2025", employee_name: "Aashish", expense_type: "Food", site_id: "NOKIA-HR-JIO-RF", from: "Panchkula", to: "Ambala", amount: 150, approved_amount: 120, claim_status: "Pending" }
        ];
        setReimbursementRecords(mockData);
    }, []);

    useEffect(() => {
        const filtered = reimbursementRecords.filter(record => record.site_id === selectedSite);
        setFilteredRecords(filtered);
    }, [selectedSite, reimbursementRecords]);

    const handleSiteSelect = (siteCode: string, siteId: number) => {
        setSiteIDs(siteIDs.map(site =>
            site.id === siteId
                ? { ...site, active: true }
                : { ...site, active: false }
        ));
        setSelectedSite(siteCode);
    };

    const getStatusBadge = (status: string) => {
        const baseClasses = "px-2 py-1 rounded text-xs font-medium";
        switch (status) {
            case 'Pending':
                return `${baseClasses} bg-orange-100 text-orange-600`;
            case 'Approved':
                return `${baseClasses} bg-green-100 text-green-600`;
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
        <div className="flex h-screen bg-gray-50" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {/* Left Sidebar */}
            <div className="w-64 bg-white border-r border-gray-200">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200">
                    <div className="flex items-center">
                        <select className="text-xl font-medium bg-transparent border-none outline-none cursor-pointer text-black">
                            <option>Reimbursement List</option>
                        </select>
                        <svg className="w-4 h-4 ml-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                    <button className="p-1 text-gray-600 hover:bg-gray-100 rounded">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                    </button>
                </div>

                {/* Site ID List Header */}
                <div className="p-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
                        </svg>
                        <span>Site ID</span>
                    </div>
                </div>

                {/* Site ID List */}
                <div className="flex-1 overflow-y-auto">
                    {siteIDs.map((site) => (
                        <div
                            key={site.id}
                            onClick={() => handleSiteSelect(site.site_code, site.id)}
                            className={`px-4 py-3 cursor-pointer border-l-4 transition-colors ${site.active
                                ? 'bg-blue-50 border-blue-500 text-blue-700'
                                : 'border-transparent text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <div className={`text-sm font-medium ${getSiteIdColor(site.site_code)}`}>
                                {site.site_code}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Top Header */}
                <div className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-semibold text-gray-900">Reimbursement List</h1>
                        <button className="px-6 py-2 bg-[#F7AC25] text-white font-medium text-sm rounded-md hover:bg-[#E8993F] flex items-center gap-2">
                            Add New Claim
                            <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                                <span className="text-[#F7AC25] text-xs font-bold">+</span>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white border-b border-gray-200 px-6">
                    <div className="flex space-x-8">
                        <button
                            onClick={() => setActiveTab('Overview')}
                            className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'Overview'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('Claims')}
                            className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'Claims'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Claims
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 bg-white p-6">
                    {activeTab === 'Overview' && (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                            <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
                                            </svg>
                                        </th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Date</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Employee Name</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Expense Type</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">From</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">To</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Amount</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Approved Amount</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Claim Status</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200">Action</th>
                                        <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                            <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                            </svg>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRecords.map((record, index) => (
                                        <tr key={record.id} className={`border-b border-gray-200 hover:bg-gray-50 ${index === 0 ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}>
                                            <td className="px-4 py-3"></td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.date}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.employee_name}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.expense_type}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.from}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.to}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.amount}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{record.approved_amount}</td>
                                            <td className="px-4 py-3">
                                                <span className={getStatusBadge(record.claim_status)}>
                                                    {record.claim_status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <button className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded border border-blue-200 hover:bg-blue-100">
                                                    Approval
                                                </button>
                                            </td>
                                            <td className="px-4 py-3"></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredRecords.length === 0 && (
                                <div className="text-center py-12">
                                    <p className="text-gray-500">No records found for selected site</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'Claims' && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">Claims content will be displayed here</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReimbursementSitePage;