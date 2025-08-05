import Employee from "@/components/Dashboard/Employee";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout"; // Fixed typo
import React from "react";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

export const metadata: Metadata = {
    title: "Atvantiq WFMS",
    description: "This is Next.js Home page for NextAdmin Dashboard Kit",
};

export default function Home() {
    return (
        <DefaultLayout>
            {/* <Breadcrumb pageName="Admin Dashboard" userRole="admin" /> */}
            <Employee />
        </DefaultLayout>
    );
}