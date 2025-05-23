"use client";
import Link from "next/link";
import React, { useState } from "react";
type Branch = {
  name: string;
  isDefault?: boolean;
  address?: string;
};

type AddressType = 'Present' | 'Permanent';

type EmployeeAddress = {
  address_type: AddressType;
  res_no: string;
  res_name: string;
  road_street: string;
  locality_area: string;
  city: string;
  state: string;
  pincode: string;
};

type EmployeeJobDetail = {
  designation: string;
  circle: string;
  branch: string;
  department: string;
  division: string;
  date_of_joining: string;
  date_of_leaving?: string;
};

type User = {
  id: number;
  name: string;
  email: string;
  image: string;
  circle: string;
  designation: string;
  roles: string;
  branches: Branch[];
  employee_code: string;
  phone: string;
  short_name: string;
  date_of_birth: string;
  gender: string;
  employeeAddresses: EmployeeAddress[];
  employeeJobDetail: EmployeeJobDetail;
};

const allUsers: User[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    image: "https://i.pravatar.cc/40?img=1",
    circle: "North",
    designation: "Manager",
    roles: "Admin",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
      { name: "East Branch", address: "456 East Ave" },
    ],
    employee_code: "EMP001",
    phone: "1234567890",
    short_name: "JD",
    date_of_birth: "1990-01-01",
    gender: "Male",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "101",
        res_name: "Green Villa",
        road_street: "North Road",
        locality_area: "Sector 1",
        city: "Metropolis",
        state: "MetroState",
        pincode: "123456",
      },
      {
        address_type: "Permanent",
        res_no: "201",
        res_name: "Blue Villa",
        road_street: "South Road",
        locality_area: "Sector 5",
        city: "Gotham",
        state: "GothamState",
        pincode: "654321",
      },
    ],
    employeeJobDetail: {
      designation: "Manager",
      circle: "North",
      branch: "North Branch",
      department: "Operations",
      division: "Division A",
      date_of_joining: "2015-06-01",
    },
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    image: "https://i.pravatar.cc/40?img=2",
    circle: "East",
    designation: "Engineer",
    roles: "User",
    branches: [
      { name: "East Branch", isDefault: true, address: "456 East Ave" },
    ],
    employee_code: "EMP002",
    phone: "2345678901",
    short_name: "JS",
    date_of_birth: "1988-03-15",
    gender: "Female",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "102",
        res_name: "Sunrise Apt",
        road_street: "East Road",
        locality_area: "Sector 3",
        city: "Springfield",
        state: "SpringState",
        pincode: "234567",
      },
      {
        address_type: "Permanent",
        res_no: "202",
        res_name: "Hill View",
        road_street: "Hill Road",
        locality_area: "Sector 6",
        city: "Riverdale",
        state: "RiverState",
        pincode: "765432",
      },
    ],
    employeeJobDetail: {
      designation: "Engineer",
      circle: "East",
      branch: "East Branch",
      department: "Engineering",
      division: "Division B",
      date_of_joining: "2018-09-12",
    },
  },
  {
    id: 3,
    name: "Alice Johnson",
    email: "alice@example.com",
    image: "https://i.pravatar.cc/40?img=3",
    circle: "West",
    designation: "Manager",
    roles: "Moderator",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
    ],
    employee_code: "EMP003",
    phone: "3456789012",
    short_name: "AJ",
    date_of_birth: "1992-07-22",
    gender: "Female",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "103",
        res_name: "River Apt",
        road_street: "West Road",
        locality_area: "Sector 4",
        city: "Oakland",
        state: "OakState",
        pincode: "345678",
      },
      {
        address_type: "Permanent",
        res_no: "203",
        res_name: "Pine Villa",
        road_street: "Pine Road",
        locality_area: "Sector 7",
        city: "Hilltown",
        state: "HillState",
        pincode: "876543",
      },
    ],
    employeeJobDetail: {
      designation: "Manager",
      circle: "West",
      branch: "North Branch",
      department: "Management",
      division: "Division C",
      date_of_joining: "2017-11-05",
    },
  },
  {
    id: 4,
    name: "Bob Brown",
    email: "bob@example.com",
    image: "https://i.pravatar.cc/40?img=4",
    circle: "South",
    designation: "Engineer",
    roles: "User",
    branches: [
      { name: "East Branch", isDefault: true, address: "456 East Ave" },
    ],
    employee_code: "EMP004",
    phone: "4567890123",
    short_name: "BB",
    date_of_birth: "1985-12-30",
    gender: "Male",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "104",
        res_name: "Sunset Apt",
        road_street: "South Road",
        locality_area: "Sector 2",
        city: "Sunville",
        state: "SunState",
        pincode: "456789",
      },
      {
        address_type: "Permanent",
        res_no: "204",
        res_name: "Moon Villa",
        road_street: "Moon Road",
        locality_area: "Sector 8",
        city: "Starcity",
        state: "StarState",
        pincode: "987654",
      },
    ],
    employeeJobDetail: {
      designation: "Engineer",
      circle: "South",
      branch: "East Branch",
      department: "Development",
      division: "Division D",
      date_of_joining: "2019-01-20",
    },
  },
  {
    id: 5,
    name: "Eve Davis",
    email: "eve@example.com",
    image: "https://i.pravatar.cc/40?img=5",
    circle: "North",
    designation: "Designer",
    roles: "Admin",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
      { name: "East Branch", address: "456 East Ave" },
    ],
    employee_code: "EMP004",
    phone: "4567890123",
    short_name: "BB",
    date_of_birth: "1985-12-30",
    gender: "Male",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "104",
        res_name: "Sunset Apt",
        road_street: "South Road",
        locality_area: "Sector 2",
        city: "Sunville",
        state: "SunState",
        pincode: "456789",
      },
      {
        address_type: "Permanent",
        res_no: "204",
        res_name: "Moon Villa",
        road_street: "Moon Road",
        locality_area: "Sector 8",
        city: "Starcity",
        state: "StarState",
        pincode: "987654",
      },
    ],
    employeeJobDetail: {
      designation: "Engineer",
      circle: "South",
      branch: "East Branch",
      department: "Development",
      division: "Division D",
      date_of_joining: "2019-01-20",
    },
  },
  {
    id: 6,
    name: "Charlie Wilson",
    email: "charlie@example.com",
    image: "https://i.pravatar.cc/40?img=6",
    circle: "East",
    designation: "Manager",
    roles: "User",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
    ],
    employee_code: "EMP004",
    phone: "4567890123",
    short_name: "BB",
    date_of_birth: "1985-12-30",
    gender: "Male",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "104",
        res_name: "Sunset Apt",
        road_street: "South Road",
        locality_area: "Sector 2",
        city: "Sunville",
        state: "SunState",
        pincode: "456789",
      },
      {
        address_type: "Permanent",
        res_no: "204",
        res_name: "Moon Villa",
        road_street: "Moon Road",
        locality_area: "Sector 8",
        city: "Starcity",
        state: "StarState",
        pincode: "987654",
      },
    ],
    employeeJobDetail: {
      designation: "Engineer",
      circle: "South",
      branch: "East Branch",
      department: "Development",
      division: "Division D",
      date_of_joining: "2019-01-20",
    },
  },
  {
    id: 7,
    name: "Dana Scott",
    email: "dana@example.com",
    image: "https://i.pravatar.cc/40?img=7",
    circle: "West",
    designation: "Engineer",
    roles: "Admin",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
      { name: "East Branch", address: "456 East Ave" },
    ],
    employee_code: "EMP002",
    phone: "2345678901",
    short_name: "JS",
    date_of_birth: "1988-03-15",
    gender: "Female",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "102",
        res_name: "Sunrise Apt",
        road_street: "East Road",
        locality_area: "Sector 3",
        city: "Springfield",
        state: "SpringState",
        pincode: "234567",
      },
      {
        address_type: "Permanent",
        res_no: "202",
        res_name: "Hill View",
        road_street: "Hill Road",
        locality_area: "Sector 6",
        city: "Riverdale",
        state: "RiverState",
        pincode: "765432",
      },
    ],
    employeeJobDetail: {
      designation: "Engineer",
      circle: "East",
      branch: "East Branch",
      department: "Engineering",
      division: "Division B",
      date_of_joining: "2018-09-12",
    },

  },
  {
    id: 8,
    name: "Tom Hardy",
    email: "tom@example.com",
    image: "https://i.pravatar.cc/40?img=8",
    circle: "South",
    designation: "Designer",
    roles: "User",
    branches: [
      { name: "East Branch", isDefault: true, address: "456 East Ave" },
    ],
    employee_code: "EMP001",
    phone: "1234567890",
    short_name: "JD",
    date_of_birth: "1990-01-01",
    gender: "Male",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "101",
        res_name: "Green Villa",
        road_street: "North Road",
        locality_area: "Sector 1",
        city: "Metropolis",
        state: "MetroState",
        pincode: "123456",
      },
      {
        address_type: "Permanent",
        res_no: "201",
        res_name: "Blue Villa",
        road_street: "South Road",
        locality_area: "Sector 5",
        city: "Gotham",
        state: "GothamState",
        pincode: "654321",
      },
    ],
    employeeJobDetail: {
      designation: "Manager",
      circle: "North",
      branch: "North Branch",
      department: "Operations",
      division: "Division A",
      date_of_joining: "2015-06-01",
    },
  },
  {
    id: 9,
    name: "Sara Lee",
    email: "sara@example.com",
    image: "https://i.pravatar.cc/40?img=9",
    circle: "North",
    designation: "Engineer",
    roles: "Moderator",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
    ],
    employee_code: "EMP001",
    phone: "1234567890",
    short_name: "JD",
    date_of_birth: "1990-01-01",
    gender: "Male",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "101",
        res_name: "Green Villa",
        road_street: "North Road",
        locality_area: "Sector 1",
        city: "Metropolis",
        state: "MetroState",
        pincode: "123456",
      },
      {
        address_type: "Permanent",
        res_no: "201",
        res_name: "Blue Villa",
        road_street: "South Road",
        locality_area: "Sector 5",
        city: "Gotham",
        state: "GothamState",
        pincode: "654321",
      },
    ],
    employeeJobDetail: {
      designation: "Manager",
      circle: "North",
      branch: "North Branch",
      department: "Operations",
      division: "Division A",
      date_of_joining: "2015-06-01",
    },
  },
  {
    id: 10,
    name: "Kyle Cook",
    email: "kyle@example.com",
    image: "https://i.pravatar.cc/40?img=10",
    circle: "East",
    designation: "Manager",
    roles: "Admin",
    branches: [
      { name: "North Branch", isDefault: true, address: "123 North St" },
      { name: "East Branch", address: "456 East Ave" },
    ],
    employee_code: "EMP002",
    phone: "2345678901",
    short_name: "JS",
    date_of_birth: "1988-03-15",
    gender: "Female",
    employeeAddresses: [
      {
        address_type: "Present",
        res_no: "102",
        res_name: "Sunrise Apt",
        road_street: "East Road",
        locality_area: "Sector 3",
        city: "Springfield",
        state: "SpringState",
        pincode: "234567",
      },
      {
        address_type: "Permanent",
        res_no: "202",
        res_name: "Hill View",
        road_street: "Hill Road",
        locality_area: "Sector 6",
        city: "Riverdale",
        state: "RiverState",
        pincode: "765432",
      },
    ],
    employeeJobDetail: {
      designation: "Engineer",
      circle: "East",
      branch: "East Branch",
      department: "Engineering",
      division: "Division B",
      date_of_joining: "2018-09-12",
    },
  },
];

const Users = () => {
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);

  const [sortAsc, setSortAsc] = useState(true);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const openUserModal = (user: User) => {
    setSelectedUser(user);
  };

  const closeUserModal = () => {
    setSelectedUser(null);
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleEditClick = () => {
    setIsEditModalOpen(true);
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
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

  type FilterKey = "circle" | "designation" | "roles";

  const toggleFilter = (key: FilterKey) => {
    setShowFilter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFilterChange = (key: FilterKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setShowFilter((prev) => ({ ...prev, [key]: false }));
  };

  const filteredUsers = allUsers.filter((user) => {
    const matchesCircle =
      !filters.circle ||
      filters.circle === "All" ||
      user.circle === filters.circle;
    const matchesDesignation =
      !filters.designation ||
      filters.designation === "All" ||
      user.designation === filters.designation;
    const matchesRoles =
      !filters.roles || filters.roles === "All" || user.roles === filters.roles;
    return matchesCircle && matchesDesignation && matchesRoles;
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortAsc) return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const toggleDropdown = (id: number) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  function pastelColorFromName(name: string) {
    const pastelColors = [
      "#A0C4FF",
      "#BDB2FF",
      "#FFC6FF",
      "#FFADAD",
      "#FFD6A5",
      "#9BF6FF",
      "#E0BBE4",
      "#D0F4DE",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash += name.charCodeAt(i);
    }
    return pastelColors[hash % pastelColors.length];
  }

  return (
    <div className="w-[75%] mt-6">
      <div className="flex items-center justify-between mb-4">
        {/* Left: Heading */}
        <h2 className="relative text-md text-[#000] dark:text-gray-100 after:content-[''] after:absolute after:bottom-[-2px] after:left-[28%] after:-translate-x-1/2 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
          User List
        </h2>

        {/* Right: Buttons */}
        <div className="flex space-x-2">
          <button className="bg-primary text-white px-2 py-1 rounded hover:bg-blue-700 text-sm">
            <Link href={{ pathname: "/admin/add" }}>Add User</Link>
          </button>
          <button className="border-primary border-2 text-primary px-2 py-1 rounded hover:text-blue-700 text-sm">
            <Link href={{ pathname: "" }}>Bulk Upload</Link>
          </button>
        </div>
      </div>
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-8">
        <table className="w-full text-xs text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-[#f4f8fb] dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">
                <div className="flex items-center gap-1">
                  Name
                  <button
                    onClick={() => setSortAsc(!sortAsc)}
                    className="text-gray-400 text-xs hover:text-black"
                  >
                    ⇅
                  </button>
                </div>
              </th>
              <th className="px-4 py-3">
                <div className="flex items-center gap-1 relative">
                  Circle
                  <button
                    onClick={() => toggleFilter("circle")}
                    className="text-gray-400 text-xs hover:text-black"
                  >
                    ▼
                  </button>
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
                  <button
                    onClick={() => toggleFilter("designation")}
                    className="text-gray-400 text-xs hover:text-black"
                  >
                    ▼
                  </button>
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
                  <button
                    onClick={() => toggleFilter("roles")}
                    className="text-gray-400 text-xs hover:text-black"
                  >
                    ▼
                  </button>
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
                className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs"
              >
                <td className="px-4 py-1 flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white`}
                    style={{
                      backgroundColor: pastelColorFromName(user.name),
                    }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-normal text-gray-900 dark:text-white">
                      {user.name}
                    </div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                </td>

                <td className="px-4 py-1">{user.circle}</td>
                <td className="px-4 py-1">{user.designation}</td>
                <td className="px-4 py-1">{user.roles}</td>
                <td className="pr-10 py-1 text-right ">
                  <button
                    onClick={() => openUserModal(user)}
                    className="text-gray-600 hover:text-gray-900 dark:text-gray-300"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 25"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M11.9992 8.7743C9.88118 8.7743 8.16419 10.4913 8.16419 12.6093C8.16419 14.7273 9.88118 16.4443 11.9992 16.4443C14.1172 16.4443 15.8342 14.7273 15.8342 12.6093C15.8342 10.4913 14.1172 8.7743 11.9992 8.7743ZM9.66419 12.6093C9.66419 11.3197 10.7096 10.2743 11.9992 10.2743C13.2888 10.2743 14.3342 11.3197 14.3342 12.6093C14.3342 13.8989 13.2888 14.9443 11.9992 14.9443C10.7096 14.9443 9.66419 13.8989 9.66419 12.6093Z"
                        fill="#323544"
                      />
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M2.5809 8.9224C1.96404 9.99083 2.33012 11.357 3.39854 11.9739C3.88777 12.2563 3.88776 12.9625 3.39856 13.2449C2.33013 13.8618 1.96407 15.2279 2.58092 16.2964L4.09692 18.9222C4.71391 19.9908 6.08044 20.3568 7.14896 19.7399C7.63844 19.4573 8.25011 19.8106 8.25011 20.3754C8.25011 21.6092 9.2503 22.6094 10.4841 22.6094H13.5165C14.7502 22.6094 15.7501 21.6091 15.7501 20.3756C15.7501 19.8108 16.3615 19.458 16.8503 19.7402C17.9185 20.357 19.2845 19.991 19.9012 18.9227L21.4176 16.2963C22.0344 15.2279 21.6684 13.8617 20.6 13.2449C20.1108 12.9624 20.1108 12.2563 20.6 11.9739C21.6684 11.3571 22.0345 9.99089 21.4176 8.92247L19.9012 6.29604C19.2845 5.2278 17.9185 4.86179 16.8503 5.47854C16.3615 5.76076 15.7501 5.40794 15.7501 4.84314C15.7501 3.60961 14.7502 2.60938 13.5165 2.60938H10.4841C9.2503 2.60938 8.25011 3.60957 8.25011 4.84337C8.25011 5.40822 7.63842 5.76152 7.14894 5.47892C6.08042 4.86201 4.71388 5.22797 4.09689 6.29663L2.5809 8.9224ZM4.14854 10.6748C3.79755 10.4722 3.6773 10.0234 3.87994 9.6724L5.39593 7.04663C5.59863 6.69554 6.04772 6.57518 6.39894 6.77796C7.88811 7.63773 9.75011 6.56327 9.75011 4.84337C9.75011 4.43799 10.0787 4.10937 10.4841 4.10937L13.5165 4.10937C13.9216 4.10937 14.2501 4.43788 14.2501 4.84314C14.2501 6.56227 16.1112 7.63733 17.6003 6.77758C17.9511 6.57504 18.3997 6.69524 18.6022 7.04604L20.1186 9.67247C20.3212 10.0234 20.201 10.4722 19.85 10.6749C18.3608 11.5346 18.3608 13.6841 19.85 14.5439C20.2009 14.7465 20.3212 15.1953 20.1186 15.5463L18.6022 18.1727C18.3996 18.5235 17.9511 18.6437 17.6003 18.4412C16.1112 17.5815 14.2501 18.6565 14.2501 20.3756C14.2501 20.7809 13.9216 21.1094 13.5165 21.1094H10.4841C10.0787 21.1094 9.75011 20.7808 9.75011 20.3754C9.75011 18.6555 7.88812 17.5811 6.39896 18.4408C6.04774 18.6436 5.59866 18.5232 5.39596 18.1722L3.87996 15.5464C3.67732 15.1954 3.79757 14.7466 4.14856 14.5439C5.63778 13.6841 5.63775 11.5346 4.14854 10.6748Z"
                        fill="#323544"
                      />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {selectedUser && (
          <div
            className="fixed top-0 right-0 py-6 h-full bg-white dark:bg-gray-900 shadow-lg overflow-y-auto"
            style={{ width: "65%", left: "35%", height: "90%", top: "10%" }}
          >
            <div className="flex">
              {/* Left User Image */}

              {/* Right User Details */}
              <div className="w-full ">
                <div className="flex items-center justify-between px-6">
                  {/* Left: User Info */}
                  <div className="flex items-center gap-4">
                    {/* Pastel Initial Circle */}
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-medium"
                      style={{ backgroundColor: pastelColorFromName(selectedUser.name) }}
                    >
                      {selectedUser.name.charAt(0).toUpperCase()}
                    </div>

                    {/* User Text Info */}
                    <div className="items-start justify-items-start">
                      <h3 className="text-md font-semibold text-gray-900 dark:text-white">
                        {selectedUser.name}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {selectedUser.email}
                      </p>
                      <p className="text-xs mt-0.5">
                        <strong>Role:</strong> {selectedUser.roles}
                      </p>
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button onClick={handleEditClick}
                      className="flex items-center text-white bg-red-600 text-xs py-1 px-3 rounded hover:bg-red-700"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M19.3028 3.7801C18.4241 2.90142 16.9995 2.90142 16.1208 3.7801L14.3498 5.5511C14.3442 5.55633 14.3387 5.56166 14.3333 5.5671C14.3279 5.57253 14.3225 5.57803 14.3173 5.58359L5.83373 14.0672C5.57259 14.3283 5.37974 14.6497 5.27221 15.003L4.05205 19.0121C3.9714 19.2771 4.04336 19.565 4.23922 19.7608C4.43508 19.9567 4.72294 20.0287 4.98792 19.948L8.99703 18.7279C9.35035 18.6203 9.67176 18.4275 9.93291 18.1663L20.22 7.87928C21.0986 7.0006 21.0986 5.57598 20.22 4.6973L19.3028 3.7801ZM14.8639 7.15833L6.89439 15.1278C6.80735 15.2149 6.74306 15.322 6.70722 15.4398L5.8965 18.1036L8.56029 17.2928C8.67806 17.257 8.7852 17.1927 8.87225 17.1057L16.8417 9.13619L14.8639 7.15833ZM17.9024 8.07553L19.1593 6.81862C19.4522 6.52572 19.4522 6.05085 19.1593 5.75796L18.2421 4.84076C17.9492 4.54787 17.4743 4.54787 17.1814 4.84076L15.9245 6.09767L17.9024 8.07553Z" fill="#FFFFFF" />
                      </svg>
                      Edit


                    </button>

                    {isEditModalOpen && (
                      <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
                        aria-modal="true"
                        role="dialog"
                      >
                        {/* Modal Box */}
                        <div className="bg-white w-full max-w-[350px] rounded-lg shadow-lg border border-gray-200 relative z-50">
                          {/* Header */}
                          <div className="flex justify-between items-center bg-gray-100 rounded-lg border-b px-4 py-2">
                            <h2 className="text-sm font-semibold text-gray-600">Edit User</h2>
                            <button
                              onClick={closeModal}
                              className="text-gray-500 hover:text-gray-700 text-lg"
                              aria-label="Close"
                            >
                              ×
                            </button>
                          </div>

                          {/* Form */}
                          <form className="px-4 py-5 space-y-4 w-[85%]">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Name<span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                defaultValue={selectedUser.name}
                                className="w-full border px-3 py-1 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Email Address<span className="text-red-500">*</span>
                              </label>
                              <input
                                type="email"
                                defaultValue={selectedUser.email}
                                className="w-full border px-3 py-1 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Role<span className="text-red-500">*</span>
                              </label>
                              <select
                                defaultValue={selectedUser.roles}
                                className="w-full border px-3 py-1 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                              >
                                <option value="Admin">Admin</option>
                                <option value="Test_Developer">Test_Developer</option>
                                <option value="HR">HR</option>
                              </select>
                            </div>

                            {/* Buttons */}
                            <div className="flex justify-start space-x-2 pt-2">
                              <button
                                type="submit"
                                className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-2 py-1 rounded"
                              >
                                Save & Continue
                              </button>
                              <button
                                type="button"
                                onClick={closeModal}
                                className="text-gray-600 border border-gray-300 px-2 py-1 text-xs rounded hover:bg-gray-100"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}


                    <button onClick={() => toggleDropdown(selectedUser.id)} className="px-3 py-1 bg-gray-100 border-gray-500 text-black rounded dark:bg-gray-800 text-xs hover:bg-gray-300 dark:text-white font-extrabold">
                      ⋮
                    </button>
                    {openDropdownId === selectedUser.id && (
                      <div className="absolute right-11 top-17 z-10 bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-600 rounded shadow-md  text-sm">
                        <button className="block w-full text-left px-4 py-2 text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                          Inactive
                        </button>
                        <button className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                          Delete
                        </button>
                      </div>
                    )}
                    <button
                      onClick={closeUserModal}
                      className="text-sm text-gray-500 dark:text-grey-100"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="text-sm border-b border-grey-300 mt-4 px-6 relative after:content-[''] after:absolute after:bottom-[-1px] after:left-[6.3%] after:-translate-x-1/2 after:w-[80px] after:h-[2px] after:bg-blue-500 after:rounded-[2px]">
                  More Details
                </div>



                <div className="px-6 py-4 space-y-6 text-xs mt-8">
                  {/* Employee Information */}
                  <div className="border border-gray-200 rounded-md shadow-sm overflow-hidden">
                    <div className="bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">Employee Information</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-white">
                      <div><span className="font-medium text-sm">Employee Code:</span> {selectedUser.employee_code}</div>
                      <div><span className="font-medium text-sm">Email:</span> {selectedUser.email}</div>
                      <div><span className="font-medium text-sm">Name:</span> {selectedUser.name}</div>
                      <div><span className="font-medium text-sm">Phone:</span> {selectedUser.phone}</div>
                      <div><span className="font-medium text-sm">Short Name:</span> {selectedUser.short_name || "-"}</div>
                      <div><span className="font-medium text-sm">Date of Birth:</span> {selectedUser.date_of_birth}</div>
                      <div><span className="font-medium text-sm">Gender:</span> {selectedUser.gender}</div>
                    </div>
                  </div>

                  {/* Employee Addresses */}
                  {/* {selectedUser.employeeAddresses?.map((address, index) => (
    <div key={index} className="border border-gray-200 rounded-md shadow-sm overflow-hidden">
      <div className="bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">{address.address_type} Address</div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-white">
        <div><span className="font-medium text-sm">Res No:</span> {address.res_no}</div>
        <div><span className="font-medium text-sm">Res Name:</span> {address.res_name}</div>
        <div><span className="font-medium text-sm">Road/Street:</span> {address.road_street}</div>
        <div><span className="font-medium text-sm">Locality/Area:</span> {address.locality_area}</div>
        <div><span className="font-medium text-sm">City:</span> {address.city}</div>
        <div><span className="font-medium text-sm">State:</span> {address.state}</div>
        <div><span className="font-medium text-sm">Pincode:</span> {address.pincode}</div>
      </div>
    </div>
  ))} */}

                  {/* Job Details */}
                  <div className="border border-gray-200 rounded-md shadow-sm overflow-hidden">
                    <div className="bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">Job Details</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-white">
                      <div><span className="font-medium text-sm">Designation:</span> {selectedUser.employeeJobDetail.designation}</div>
                      <div><span className="font-medium text-sm">Circle:</span> {selectedUser.employeeJobDetail.circle}</div>
                      <div><span className="font-medium text-sm">Branch:</span> {selectedUser.employeeJobDetail.branch}</div>
                      <div><span className="font-medium text-sm">Department:</span> {selectedUser.employeeJobDetail.department}</div>
                      <div><span className="font-medium text-sm">Division:</span> {selectedUser.employeeJobDetail.division}</div>
                      <div><span className="font-medium text-sm">Date of Joining:</span> {selectedUser.employeeJobDetail.date_of_joining}</div>
                      <div><span className="font-medium text-sm">Date of Leaving:</span> {selectedUser.employeeJobDetail.date_of_leaving || "-"}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-2 text-xs bg-white border-t dark:bg-gray-800 dark:text-white">
          <div>Showing 1–10 of {allUsers.length} entries</div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">
              Previous
            </button>
            <button className="px-3 py-1 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

  );
};

export default Users;
