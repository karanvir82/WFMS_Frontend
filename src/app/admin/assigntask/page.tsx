import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import AdminAttendance from "@/components/Admin/AdminAttendance/AdminAttendance";
import AssignTask from "@/components/Admin/AssignTask/AssignTask";

export const metadata: Metadata = {
    title:
        'Atvantiq WFMS',

    description: "This is Next.js Login Page NextAdmin Dashboard Kit",
};

const Create: React.FC = () => {
    return (
        <DefaultLayout>
            {/* <Breadcrumb pageName="Create a new site" userRole="admin" /> */}
            
            <AssignTask />
        </DefaultLayout>
    );
};
/* <Breadcrumb pageName="Create a new site" userRole="admin" /> */
export default Create;
