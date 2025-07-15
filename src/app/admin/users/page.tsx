import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import React from "react";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import Users from "@/components/UserPage/Users"
import UserPage from '../../../components/UserPage/UserPage';

export const metadata: Metadata = {
    title:
        'Atvantiq WFMS',

    description: "Users",
};

export default function Home() {
    return (
        <>
            <DefaultLayout>
                {/* <Breadcrumb pageName="User" userRole="admin" /> */}
                <Users />
            </DefaultLayout>
        </>
    );
}
