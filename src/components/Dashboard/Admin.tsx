"use client";
import React, { useEffect } from "react";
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
   
    return (
        <>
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

            <div className="py-6">
                <h2 className="relative text-md text-[#000] dark:text-gray-100 mb-4 after:content-[''] after:absolute after:bottom-[-2px] after:left-[40%] after:-translate-x-1/2 after:w-[30px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">Progress Graph</h2>

                <ChartOne />
            </div>
            <ProjectStatusOverview />
            {/*<ChartThree />
                <MapOne />
                <div className="col-span-12 xl:col-span-8">
                    <TableOne />
                </div>
                <ChatCard /> */}

        </>
    );
};

export default ECommerce;
