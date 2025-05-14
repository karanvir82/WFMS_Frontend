"use client"
import Link from "next/link";
import React, { useState } from "react";
const allUsers = [
    {
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        image: "https://i.pravatar.cc/40?img=1",
        circle: "North",
        designation: "Manager",
        roles: "Admin",
    },
    {
        id: 2,
        name: "Jane Smith",
        email: "jane@example.com",
        image: "https://i.pravatar.cc/40?img=2",
        circle: "East",
        designation: "Engineer",
        roles: "User",
    },
    {
        id: 3,
        name: "Alice Johnson",
        email: "alice@example.com",
        image: "https://i.pravatar.cc/40?img=3",
        circle: "West",
        designation: "Manager",
        roles: "Moderator",
    },
    {
        id: 4,
        name: "Bob Brown",
        email: "bob@example.com",
        image: "https://i.pravatar.cc/40?img=4",
        circle: "South",
        designation: "Engineer",
        roles: "User",
    },
    {
        id: 5,
        name: "Eve Davis",
        email: "eve@example.com",
        image: "https://i.pravatar.cc/40?img=5",
        circle: "North",
        designation: "Designer",
        roles: "Admin",
    },
    {
        id: 6,
        name: "Charlie Wilson",
        email: "charlie@example.com",
        image: "https://i.pravatar.cc/40?img=6",
        circle: "East",
        designation: "Manager",
        roles: "User",
    },
    {
        id: 7,
        name: "Dana Scott",
        email: "dana@example.com",
        image: "https://i.pravatar.cc/40?img=7",
        circle: "West",
        designation: "Engineer",
        roles: "Admin",
    },
    {
        id: 8,
        name: "Tom Hardy",
        email: "tom@example.com",
        image: "https://i.pravatar.cc/40?img=8",
        circle: "South",
        designation: "Designer",
        roles: "User",
    },
    {
        id: 9,
        name: "Sara Lee",
        email: "sara@example.com",
        image: "https://i.pravatar.cc/40?img=9",
        circle: "North",
        designation: "Engineer",
        roles: "Moderator",
    },
    {
        id: 10,
        name: "Kyle Cook",
        email: "kyle@example.com",
        image: "https://i.pravatar.cc/40?img=10",
        circle: "East",
        designation: "Manager",
        roles: "Admin",
    },
];

const Users = () => {
    const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);

    const [sortAsc, setSortAsc] = useState(true);

    const toggleDropdown = (id: number) => {
        setOpenDropdownId(openDropdownId === id ? null : id);
    };

    const [showFilter, setShowFilter] = useState({
        circle: false,
        designation: false,
        roles: false,
    });

    const [filters, setFilters] = useState({
        circle: "",
        designation: "",
        roles: "",
    });

    const toggleSort = () => setSortAsc(!sortAsc);

    type FilterKey = 'circle' | 'designation' | 'roles';

    const toggleFilter = (key: FilterKey) => {
        setShowFilter((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleFilterChange = (key: FilterKey, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setShowFilter((prev) => ({ ...prev, [key]: false }));
    };



    const filteredUsers = allUsers.filter((user) => {
        const matchesCircle = !filters.circle || filters.circle === "All" || user.circle === filters.circle;
        const matchesDesignation = !filters.designation || filters.designation === "All" || user.designation === filters.designation;
        const matchesRoles = !filters.roles || filters.roles === "All" || user.roles === filters.roles;
        return matchesCircle && matchesDesignation && matchesRoles;
    });


    const sortedUsers = [...filteredUsers].sort((a, b) => {
        if (sortAsc) return a.name.localeCompare(b.name);
        return b.name.localeCompare(a.name);
    });


    return (

        <div className="w-[75%] mt-6">
            <div className="flex items-center justify-between mb-4">
                {/* Left: Heading */}
                <h2 className="relative text-md text-[#000] dark:text-gray-100 after:content-[''] after:absolute after:bottom-[-2px] after:left-[28%] after:-translate-x-1/2 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
                    User List
                </h2>

                {/* Right: Buttons */}
                <div className="flex space-x-2">
                    <button className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">
                        <Link href={{ pathname: "" }}>Add User</Link>
                    </button>
                    <button className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">
                        <Link href={{ pathname: "" }}>Bulk Upload</Link>
                    </button>
                </div>
            </div>
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-8">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th className="px-4 py-3 w-5">#</th>
                            <th className="px-4 py-3">
                                <div className="flex items-center gap-1">
                                    Name
                                    <button onClick={() => setSortAsc(!sortAsc)} className="text-gray-400 text-xs hover:text-black">
                                        ⇅
                                    </button>
                                </div>
                            </th>
                            <th className="px-4 py-3">
                                <div className="flex items-center gap-1 relative">
                                    Circle
                                    <button onClick={() => toggleFilter("circle")} className="text-gray-400 text-xs hover:text-black">▼</button>
                                    {showFilter.circle && (
                                        <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs">
                                            {["All", "North", "South", "East", "West"].map((val) => (
                                                <div
                                                    key={val}
                                                    className="cursor-pointer hover:underline p-1"
                                                    onClick={() => handleFilterChange("circle", val)}
                                                >
                                                    {val}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                </div>
                            </th>
                            <th className="px-4 py-3">
                                <div className="flex items-center gap-1 relative">
                                    Designation
                                    <button onClick={() => toggleFilter("designation")} className="text-gray-400 text-xs hover:text-black">▼</button>
                                    {showFilter.designation && (
                                        <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs">
                                            {["All", "Manager", "Executive", "Intern"].map((val) => (
                                                <div
                                                    key={val}
                                                    className="cursor-pointer hover:underline p-1"
                                                    onClick={() => handleFilterChange("designation", val)}
                                                >
                                                    {val}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </th>
                            <th className="px-4 py-3">
                                <div className="flex items-center gap-1 relative">
                                    Roles
                                    <button onClick={() => toggleFilter("roles")} className="text-gray-400 text-xs hover:text-black">▼</button>
                                    {showFilter.roles && (
                                        <div className="absolute top-full mt-1 text-gray-500 bg-white border shadow rounded z-10 p-3 text-xs">
                                            {["Admin", "User"].map((val) => (
                                                <div
                                                    key={val}
                                                    className="cursor-pointer hover:underline p-1"
                                                    onClick={() => handleFilterChange("roles", val)}
                                                >
                                                    {val}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                </div>
                            </th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedUsers.map((user, index) => (
                            <tr
                                key={user.id}
                                className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                            >
                                <td className="px-4 py-1">
                                    <input type="checkbox" />
                                </td>
                                <td className="px-4 py-1 flex items-center gap-2">
                                    <img src={user.image} alt="avatar" className="w-8 h-8 rounded-full" />
                                    <div>
                                        <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                                        <div className="text-xs text-gray-500">{user.email}</div>
                                    </div>
                                </td>
                                <td className="px-4 py-1">{user.circle}</td>
                                <td className="px-4 py-1">{user.designation}</td>
                                <td className="px-4 py-1">{user.roles}</td>
                                <td className="px-4 py-1 text-right">
                                    <button
                                        onClick={() => toggleDropdown(user.id)}
                                        className="text-gray-600 hover:text-gray-900 dark:text-gray-300"
                                    >
                                        ⋮
                                    </button>
                                    {openDropdownId === user.id && (
                                        <div className="absolute right-5 z-10 bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-600 rounded shadow-md w-28 text-sm">
                                            <button className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                                                Edit
                                            </button>
                                            <button className="block w-full text-left px-4 py-2 text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                                                Inactive
                                            </button>
                                            <button className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-2 text-sm bg-white border-t dark:bg-gray-800 dark:text-white">
                    <div>Showing 1–10 of {allUsers.length} entries</div>
                    <div className="flex items-center space-x-2">
                        <button className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">Prev</button>
                        <button className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Users;

