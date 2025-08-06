"use client";
import React, { useState, useEffect } from "react";

interface ReimbursementRecord {
    id: number;
    date: string;
    employee_name: string;
    site_id: string;
    expense_type: string;
    from: string;
    to: string;
    amount: number;
    approved_amount: number;
}

type SortField =
    | "date"
    | "employee_name"
    | "site_id"
    | "expense_type"
    | "from"
    | "to"
    | "amount"
    | "approved_amount";

const ReimbursementList: React.FC = () => {
    const [reimbursementRecords, setReimbursementRecords] = useState<
        ReimbursementRecord[]
    >([]);
    const [sortField, setSortField] = useState<SortField>("date");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [filterDays, setFilterDays] = useState("Last 7 days");
    const [keywords, setKeywords] = useState("Keywords");

    useEffect(() => {
        const mockData: ReimbursementRecord[] = [
            {
                id: 1,
                date: "06-07-2025",
                employee_name: "Akshay",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Traveling",
                from: "Panchkula",
                to: "Ambala",
                amount: 100,
                approved_amount: 100,
            },
            {
                id: 2,
                date: "06-07-2025",
                employee_name: "Akhil",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Food",
                from: "Panchkula",
                to: "Ambala",
                amount: 250,
                approved_amount: 250,
            },
            {
                id: 3,
                date: "06-07-2025",
                employee_name: "Jaspal",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Hotel",
                from: "Panchkula",
                to: "Ambala",
                amount: 300,
                approved_amount: 250,
            },
            {
                id: 4,
                date: "06-07-2025",
                employee_name: "Aashish",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Food",
                from: "Panchkula",
                to: "Ambala",
                amount: 150,
                approved_amount: 120,
            },
            {
                id: 5,
                date: "06-07-2025",
                employee_name: "Simar",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Traveling",
                from: "Panchkula",
                to: "Ambala",
                amount: 100,
                approved_amount: 100,
            },
            {
                id: 6,
                date: "06-07-2025",
                employee_name: "Samit",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Food",
                from: "Panchkula",
                to: "Ambala",
                amount: 165,
                approved_amount: 150,
            },
            {
                id: 7,
                date: "06-07-2025",
                employee_name: "Amit",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Traveling",
                from: "Panchkula",
                to: "Ambala",
                amount: 400,
                approved_amount: 350,
            },
            {
                id: 8,
                date: "06-07-2025",
                employee_name: "Rohan",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Hotel",
                from: "Panchkula",
                to: "Ambala",
                amount: 500,
                approved_amount: 400,
            },
            {
                id: 9,
                date: "06-07-2025",
                employee_name: "Akshay",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Traveling",
                from: "Panchkula",
                to: "Ambala",
                amount: 100,
                approved_amount: 100,
            },
            {
                id: 10,
                date: "06-07-2025",
                employee_name: "Akhil",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Food",
                from: "Panchkula",
                to: "Ambala",
                amount: 250,
                approved_amount: 250,
            },
            {
                id: 11,
                date: "06-07-2025",
                employee_name: "Jaspal",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Hotel",
                from: "Panchkula",
                to: "Ambala",
                amount: 300,
                approved_amount: 250,
            },
            {
                id: 12,
                date: "06-07-2025",
                employee_name: "Aashish",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Food",
                from: "Panchkula",
                to: "Ambala",
                amount: 150,
                approved_amount: 120,
            },
            {
                id: 13,
                date: "06-07-2025",
                employee_name: "Simar",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Traveling",
                from: "Panchkula",
                to: "Ambala",
                amount: 100,
                approved_amount: 100,
            },
            {
                id: 14,
                date: "06-07-2025",
                employee_name: "Samit",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Food",
                from: "Panchkula",
                to: "Ambala",
                amount: 165,
                approved_amount: 150,
            },
            {
                id: 15,
                date: "06-07-2025",
                employee_name: "Amit",
                site_id: "NOKIA-HR-JIO-RF",
                expense_type: "Traveling",
                from: "Panchkula",
                to: "Ambala",
                amount: 400,
                approved_amount: 350,
            },
            {
                id: 16,
                date: "06-07-2025",
                employee_name: "Rohan",
                site_id: "ERIC-HP-AIR-5G",
                expense_type: "Hotel",
                from: "Panchkula",
                to: "Ambala",
                amount: 500,
                approved_amount: 400,
            },
        ];
        setReimbursementRecords(mockData);
    }, []);

    const totalPages = Math.ceil(reimbursementRecords.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(
        startIndex + itemsPerPage,
        reimbursementRecords.length
    );
    const currentRecords = reimbursementRecords.slice(startIndex, endIndex);

    const handleSort = (field: SortField) => {
        setSortField(field);
    };

    const getSiteIdColor = (siteId: string) => {
        return siteId.includes("ERIC-HP-AIR-5G")
            ? "text-blue-600"
            : "text-gray-600";
    };

    return (
        <div
            className="relative bg-white min-h-screen mx-[-8px]"
            style={{ fontFamily: "Poppins, sans-serif" }}
        >
            {/* Header */}
            <div className="flex justify-between items-center mb-2 px-2  ">
                <div className="flex items-center">
                    <select className="pr-5 text-2xl font-medium bg-transparent border-none outline-none cursor-pointer text-black">
                        <option>Reimbursement List </option>
                        <option>Reimbursement</option>
                    </select>
                </div>
                <div className="flex items-center space-x-2">
                    {/* Add New Claim Button */}
                    <button className="px-4 py-1.5 bg-[#F7AC25] hover:bg-[#E8993F] text-white font-medium rounded-md flex items-center gap-1 text-sm transition-colors">
                        <span>Add New Claim</span>
                        <span className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                            <span className="text-[#F7AC25] text-xs font-bold">+</span>
                        </span>
                    </button>

                    {/* Menu Button */}
                    <button className="px-2 py-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center transition-colors">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Filter Section */}
            <div className="flex items-center gap-4 px-4 mb-4">
                <button className="bg-[#FAFAFA] rounded-md flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200">
                    <div className="flex items-center gap-2 pt-[6px] px-2 w-full relative">
                        {/* Circle icon */}
                        <div className="w-5 h-5 border border-gray-300 rounded-full flex items-center justify-center mb-2">
                            <svg
                                className="w-3 h-3 text-gray-500"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </div>

                        {/* Select with custom arrow */}
                        <div className="relative w-full">
                            <select
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                className="px-3 pb-[7px] h-6 w-full text-sm text-gray-600 bg-transparent border-none outline-none cursor-pointer appearance-none pr-8"
                            >
                                <option>Last 7 days</option>
                                <option>Last 30 days</option>
                                <option>Last 90 days</option>
                            </select>

                            {/* Bigger dropdown arrow */}
                            <div className="pointer-events-none absolute right-1 top-[10.5px] transform -translate-y-1/2">
                                <svg
                                    className="w-5 h-5 text-gray-500"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.293l3.71-4.06a.75.75 0 111.1 1.02l-4.25 4.65a.75.75 0 01-1.1 0l-4.25-4.65a.75.75 0 01.02-1.06z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </button>

                <button className="bg-[#FAFAFA] rounded-md flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200">
                    <div className="flex items-center gap-2 pt-[6px] px-2 w-full relative">
                        {/* Search Icon */}
                        <div className="w-5 h-5 border border-gray-300 rounded-full flex items-center justify-center mb-2">
                            <svg
                                className="w-3
h-3 text-gray-500"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </div>

                        {/* Select box with custom arrow */}
                        <div className="relative w-full">
                            <select
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                className="px-3 pb-[7px] h-6 w-full text-sm text-gray-600 bg-transparent border-none outline-none cursor-pointer appearance-none pr-6"
                            >
                                <option>Keywords</option>
                                <option>Name</option>
                                <option>Site ID</option>
                                <option>Expense Type</option>
                            </select>

                            {/* Custom arrow */}
                            <div className="  pointer-events-none absolute right-1 top-[10.5px] transform -translate-y-1/2">
                                <svg
                                    className="w-5 h-5 text-gray-500"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.293l3.71-4.06a.75.75 0 111.1 1.02l-4.25 4.65a.75.75 0 01-1.1 0l-4.25-4.65a.75.75 0 01.02-1.06z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </button>

                <button className="bg-[#FAFAFA] px-10 py-1 rounded-md flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 ">
                    <span>Add Filter</span>
                    <span className="text-lg">+</span>
                </button>
            </div>

            {/* Table Container */}
            <div className="border border-gray-200 mx-4">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                <svg
                                    className="w-3 h-3 text-gray-600"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
                                </svg>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("date")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>Date</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("employee_name")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>Employee Name</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("site_id")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>Site ID</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("expense_type")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>Expense Type</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("from")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>From</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("to")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>To</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("amount")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>Amount</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th
                                className="px-4 py-3 text-left text-sm font-normal text-gray-700 cursor-pointer hover:bg-gray-200 border-b border-gray-200"
                                onClick={() => handleSort("approved_amount")}
                            >
                                <div className="flex items-center gap-1">
                                    <span>Approved Amount</span>
                                    <span className="text-gray-400">↕</span>
                                </div>
                            </th>
                            <th className="w-8 px-4 py-3 text-left border-b border-gray-200">
                                <svg
                                    className="w-3 h-3 text-gray-600"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentRecords.map((record) => (
                            <tr
                                key={record.id}
                                className="border-b border-gray-200 hover:bg-gray-50 h-11"
                            >
                                <td className="px-4 py-3"></td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {record.date}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {record.employee_name}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span className={getSiteIdColor(record.site_id)}>
                                        {record.site_id}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {record.expense_type}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {record.from}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">{record.to}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {record.amount}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {record.approved_amount}
                                </td>
                                <td className="px-4 py-3"></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Table Footer */}
                <div className="flex justify-between items-center p-4 bg-white">
                    <div className="text-sm text-gray-600">
                        Showing results {startIndex + 1}-{endIndex} of{" "}
                        {reimbursementRecords.length} entries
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
                            onClick={() =>
                                setCurrentPage(Math.min(totalPages, currentPage + 1))
                            }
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

export default ReimbursementList;