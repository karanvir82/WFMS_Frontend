"use client";
import React from "react";
import Link from "next/link";

const EmployeeDashboard: React.FC = () => {
    return (
        <>
            {/* Employee Stats Overview */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5">
                {/* Today's Hours */}
                <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
                    <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
                        <svg
                            className="fill-primary dark:fill-white"
                            width="22"
                            height="16"
                            viewBox="0 0 22 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M11 15.1156C4.19376 15.1156 0.825012 8.61876 0.687512 8.34376C0.584387 8.13751 0.584387 7.86251 0.687512 7.65626C0.825012 7.38126 4.19376 0.918762 11 0.918762C17.8063 0.918762 21.175 7.38126 21.3125 7.65626C21.4156 7.86251 21.4156 8.13751 21.3125 8.34376C21.175 8.61876 17.8063 15.1156 11 15.1156ZM2.26876 8.00001C3.02501 9.27189 5.98126 13.5688 11 13.5688C16.0188 13.5688 18.975 9.27189 19.7313 8.00001C18.975 6.72814 16.0188 2.43126 11 2.43126C5.98126 2.43126 3.02501 6.72814 2.26876 8.00001Z"
                                fill=""
                            />
                            <path
                                d="M11 10.9219C9.38438 10.9219 8.07812 9.61562 8.07812 8C8.07812 6.38438 9.38438 5.07812 11 5.07812C12.6156 5.07812 13.9219 6.38438 13.9219 8C13.9219 9.61562 12.6156 10.9219 11 10.9219ZM11 6.625C10.2437 6.625 9.625 7.24375 9.625 8C9.625 8.75625 10.2437 9.375 11 9.375C11.7563 9.375 12.375 8.75625 12.375 8C12.375 7.24375 11.7563 6.625 11 6.625Z"
                                fill=""
                            />
                        </svg>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                        <div>
                            <h4 className="text-title-md font-bold text-black dark:text-white">
                                7.5h
                            </h4>
                            <span className="text-sm font-medium">Today's Hours</span>
                        </div>
                        <span className="flex items-center gap-1 text-sm font-medium text-meta-3">
                            +0.5h
                        </span>
                    </div>
                </div>

                {/* This Week's Hours */}
                <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
                    <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
                        <svg
                            className="fill-primary dark:fill-white"
                            width="20"
                            height="22"
                            viewBox="0 0 20 22"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M11.7531 16.4312C10.3781 16.4312 9.27808 17.5312 9.27808 18.9062C9.27808 20.2812 10.3781 21.3812 11.7531 21.3812C13.1281 21.3812 14.2281 20.2812 14.2281 18.9062C14.2281 17.5656 13.1281 16.4312 11.7531 16.4312Z"
                                fill=""
                            />
                            <path
                                d="M5.22183 16.4312C3.84683 16.4312 2.74683 17.5312 2.74683 18.9062C2.74683 20.2812 3.84683 21.3812 5.22183 21.3812C6.59683 21.3812 7.69683 20.2812 7.69683 18.9062C7.69683 17.5656 6.59683 16.4312 5.22183 16.4312Z"
                                fill=""
                            />
                        </svg>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                        <div>
                            <h4 className="text-title-md font-bold text-black dark:text-white">
                                38h
                            </h4>
                            <span className="text-sm font-medium">This Week</span>
                        </div>
                        <span className="flex items-center gap-1 text-sm font-medium text-meta-3">
                            +2h
                        </span>
                    </div>
                </div>

                {/* Tasks Completed */}
                <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
                    <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
                        <svg
                            className="fill-primary dark:fill-white"
                            width="22"
                            height="22"
                            viewBox="0 0 22 22"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M21.1063 18.0469L19.3875 3.23126C19.2157 1.71876 17.9838 0.584381 16.4594 0.584381H5.53748C4.01248 0.584381 2.78123 1.71876 2.60938 3.23126L0.890624 18.0469C0.775624 19.0625 1.23438 20.0313 2.08748 20.6563C2.64998 21.0313 3.28123 21.2188 3.93748 21.2188C4.62498 21.2188 5.28748 21.0063 5.84998 20.6313L10.0969 17.2188C10.2375 17.1125 10.4094 17.1125 10.55 17.2188L14.7969 20.6313C15.8125 21.3813 17.1813 21.3813 18.1969 20.6313C19.05 20.0063 19.5094 19.0313 19.3938 18.0469Z"
                                fill=""
                            />
                        </svg>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                        <div>
                            <h4 className="text-title-md font-bold text-black dark:text-white">
                                12
                            </h4>
                            <span className="text-sm font-medium">Tasks Done</span>
                        </div>
                        <span className="flex items-center gap-1 text-sm font-medium text-meta-5">
                            +3
                        </span>
                    </div>
                </div>

                {/* Leave Balance */}
                <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
                    <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
                        <svg
                            className="fill-primary dark:fill-white"
                            width="18"
                            height="18"
                            viewBox="0 0 18 18"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M9.0002 7.79065C11.0814 7.79065 12.7689 6.1594 12.7689 4.1344C12.7689 2.1094 11.0814 0.478149 9.0002 0.478149C6.91895 0.478149 5.23145 2.1094 5.23145 4.1344C5.23145 6.1594 6.91895 7.79065 9.0002 7.79065ZM9.0002 1.7719C10.3783 1.7719 11.5033 2.84065 11.5033 4.16252C11.5033 5.4844 10.3783 6.55315 9.0002 6.55315C7.62207 6.55315 6.49707 5.4844 6.49707 4.16252C6.49707 2.84065 7.62207 1.7719 9.0002 1.7719Z"
                                fill=""
                            />
                            <path
                                d="M10.8283 9.05627H7.17207C4.16269 9.05627 1.71582 11.5313 1.71582 14.5406V16.875C1.71582 17.2125 1.99707 17.5219 2.3627 17.5219C2.72832 17.5219 3.00957 17.2407 3.00957 16.875V14.5406C3.00957 12.2344 4.89394 10.3219 7.22832 10.3219H10.8564C13.1627 10.3219 15.0752 12.2063 15.0752 14.5406V16.875C15.0752 17.2125 15.3564 17.5219 15.7221 17.5219C16.0877 17.5219 16.3689 17.2407 16.3689 16.875V14.5406C16.2846 11.5313 13.8377 9.05627 10.8283 9.05627Z"
                                fill=""
                            />
                        </svg>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                        <div>
                            <h4 className="text-title-md font-bold text-black dark:text-white">
                                15
                            </h4>
                            <span className="text-sm font-medium">Leave Days</span>
                        </div>
                        <span className="flex items-center gap-1 text-sm font-medium text-meta-6">
                            Available
                        </span>
                    </div>
                </div>
            </div>

            {/* Quick Actions Section */}
            <div className="mt-8 mb-6">
                <h2 className="relative text-lg text-[#000] dark:text-gray-100 mb-6 after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
                    Quick Actions
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link
                        href="/employee/attendance"
                        className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-stroke dark:border-strokedark hover:shadow-md transition-shadow"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-3">
                            <svg className="fill-primary" width="20" height="20" viewBox="0 0 20 20">
                                <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm1-13h-2v6l5.25 3.15.75-1.23L11 9.75V5z" />
                            </svg>
                        </div>
                        <span className="text-sm font-medium text-center">Mark Attendance</span>
                    </Link>

                    <Link
                        href="/employee/leave"
                        className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-stroke dark:border-strokedark hover:shadow-md transition-shadow"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 mb-3">
                            <svg className="fill-success" width="20" height="20" viewBox="0 0 20 20">
                                <path d="M17 3H16V2C16 0.9 15.1 0 14 0S12 0.9 12 2V3H8V2C8 0.9 7.1 0 6 0S4 0.9 4 2V3H3C1.9 3 1 3.9 1 5V17C1 18.1 1.9 19 3 19H17C18.1 19 19 18.1 19 17V5C19 3.9 18.1 3 17 3ZM14 2C14.6 2 15 2.4 15 3V5C15 5.6 14.6 6 14 6S13 5.6 13 5V3C13 2.4 13.4 2 14 2ZM6 2C6.6 2 7 2.4 7 3V5C7 5.6 6.6 6 6 6S5 5.6 5 5V3C5 2.4 5.4 2 6 2ZM17 17H3V8H17V17Z" />
                            </svg>
                        </div>
                        <span className="text-sm font-medium text-center">Apply Leave</span>
                    </Link>

                    <Link
                        href="/employee/reimbursement"
                        className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-stroke dark:border-strokedark hover:shadow-md transition-shadow"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10 mb-3">
                            <svg className="fill-warning" width="20" height="20" viewBox="0 0 20 20">
                                <path d="M18 4H16V2C16 0.9 15.1 0 14 0H6C4.9 0 4 0.9 4 2V4H2C0.9 4 0 4.9 0 6V18C0 19.1 0.9 20 2 20H18C19.1 20 20 19.1 20 18V6C20 4.9 19.1 4 18 4ZM6 2H14V4H6V2ZM18 18H2V6H18V18ZM14 9H12V11H10V9H8V13H10V15H12V13H14V9Z" />
                            </svg>
                        </div>
                        <span className="text-sm font-medium text-center">Reimbursement</span>
                    </Link>

                    <Link
                        href="/employee/profile"
                        className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-stroke dark:border-strokedark hover:shadow-md transition-shadow"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-meta-1/10 mb-3">
                            <svg className="fill-meta-1" width="20" height="20" viewBox="0 0 20 20">
                                <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zm0 5c1.381 0 2.5 1.119 2.5 2.5S11.381 10 10 10s-2.5-1.119-2.5-2.5S8.619 5 10 5zm0 13c-2.209 0-4.209-.896-5.664-2.344C5.224 14.769 7.464 14 10 14s4.776.769 5.664 1.656C14.209 17.104 12.209 18 10 18z" />
                            </svg>
                        </div>
                        <span className="text-sm font-medium text-center">My Profile</span>
                    </Link>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Attendance Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-stroke dark:border-strokedark">
                    <h3 className="relative text-md font-semibold text-[#000] dark:text-gray-100 mb-6 after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
                        My Attendance Overview
                    </h3>
                    <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-primary mb-2">95%</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Attendance Rate</div>
                            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <div className="text-xl font-semibold text-success">22</div>
                                    <div className="text-xs text-gray-500">Present</div>
                                </div>
                                <div>
                                    <div className="text-xl font-semibold text-danger">1</div>
                                    <div className="text-xs text-gray-500">Absent</div>
                                </div>
                                <div>
                                    <div className="text-xl font-semibold text-warning">2</div>
                                    <div className="text-xs text-gray-500">Late</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Task Progress Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-stroke dark:border-strokedark">
                    <h3 className="relative text-md font-semibold text-[#000] dark:text-gray-100 mb-6 after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
                        Task Progress
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Completed</span>
                            <span className="text-sm font-bold text-success">12 tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-success h-2 rounded-full" style={{ width: '75%' }}></div>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                            <span className="text-sm font-medium">In Progress</span>
                            <span className="text-sm font-bold text-warning">3 tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-warning h-2 rounded-full" style={{ width: '18%' }}></div>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                            <span className="text-sm font-medium">Pending</span>
                            <span className="text-sm font-bold text-danger">1 task</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-danger h-2 rounded-full" style={{ width: '7%' }}></div>
                        </div>

                        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-primary">16</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Total Tasks This Month</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-stroke dark:border-strokedark">
                <h2 className="relative text-lg font-semibold text-[#000] dark:text-gray-100 mb-6 after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
                    Recent Activities
                </h2>
                <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-success/10 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 fill-success" viewBox="0 0 20 20">
                                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                            </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                Completed task: "Update user documentation"
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">2 hours ago</p>
                        </div>
                    </div>

                    <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 fill-primary" viewBox="0 0 20 20">
                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                Checked in at 9:15 AM
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Today</p>
                        </div>
                    </div>

                    <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-warning/10 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 fill-warning" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                Applied for leave: Dec 25-26, 2024
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Yesterday</p>
                        </div>
                    </div>

                    <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-meta-1/10 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 fill-meta-1" viewBox="0 0 20 20">
                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                Reimbursement approved: $45.00
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">2 days ago</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EmployeeDashboard;