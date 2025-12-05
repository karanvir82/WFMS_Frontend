"use client";
import React, { useEffect, useState } from "react";
import useAuth from "@/hooks/useAuth";
import UnauthorizedModal from "@/components/UnauthorizedModal";
import ChartThree from "../Charts/ChartThree";
import ChartTwo from "../Charts/ChartTwo";
import ChatCard from "../Chat/ChatCard";
import TableOne from "../Tables/TableOne";
import MapOne from "../Maps/MapOne";
import DataStatsOne from "@/components/DataStats/DataStatsOne";
import ChartOne from "@/components/Charts/ChartOne";
import Link from "next/link"; // Import Link component
import ProjectStatusOverview from "../Charts/ChartTwo";
import { toast } from "sonner";

const ECommerce: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth({ redirectTo: undefined });
  const [showUnauthorized, setShowUnauthorized] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setShowUnauthorized(true);
    } else {
      setShowUnauthorized(false);
    }
  }, [isAuthenticated, isLoading]);

  const handleLogin = () => {
    window.location.href = "/admin/auth";
  };

  return (
    <>
      <UnauthorizedModal open={showUnauthorized} onLogin={handleLogin} />
      <div className="container  bg-white dark:bg-gray-900 pb-1.5">
        <div className="flex justify-between items-center mb-1 mt-[-10px]">
          <div className="flex items-center space-x-2">
            <button className="flex items-center text-xl 2xl:text-2xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
              <span>Dashboard</span>
              <svg
                className="w-5 h-5 text-black ml-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>

          <div className="relative main-menu">
            <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>
        <DataStatsOne />
        {/* <div className="mt-4 mb-4 flex space-x-4 text-2xl">

                <div className="mt-4 mb-4">
                    <Link href="/admin/add" className="text-blue-500 hover:text-blue-700">
                        Create New User
                    </Link>
                </div>
                <div className="mt-4 mb-4">
                    <Link href="/user/test" className="text-blue-500 hover:text-blue-700">
                        Attendance

                    </Link>
                </div> <div className="mt-4 mb-4">
                    <Link href="/admin/add" className="text-blue-500 hover:text-blue-700">
                        Reimbursement

                    </Link>
                </div> <div className="mt-4 mb-4">
                    <Link href="/admin/add" className="text-blue-500 hover:text-blue-700">
                        Vendor Management

                    </Link>
                </div>
                <div className="mt-4 mb-4">
                    <Link href="/admin/site" className="text-blue-500 hover:text-blue-700">
                        Create Site

                    </Link>
                </div><div className="mt-4 mb-4">
                    <Link href="/admin/add" className="text-blue-500 hover:text-blue-700">
                        Approvals

                    </Link>
                </div> <div className="mt-4 mb-4">
                    <Link href="/admin/add" className="text-blue-500 hover:text-blue-700">
                        Report Generations

                    </Link>
                </div>

            </div> */}

        <div className="my-2 border border-[#e7e7e7] rounded-[10px] p-4">
          <ChartOne />
        </div>
        <ProjectStatusOverview />
        {/*<ChartThree />
                <MapOne />
                <div className="col-span-12 xl:col-span-8">
                    <TableOne />
                </div>
                <ChatCard /> */}
      </div>
    </>
  );
};

export default ECommerce;
