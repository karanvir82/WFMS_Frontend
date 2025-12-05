import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import ProjectList from "@/components/Admin/AdminProject/ProjectList";

export const metadata: Metadata = {
  title:
    // "Next.js E-commerce Dashboard Page | NextAdmin - Next.js Dashboard Kit",
    "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", // main favicon
  },
};

const Create: React.FC = () => {
  return (
    <DefaultLayout>
      {/* <Breadcrumb pageName="Project List" userRole="admin" /> */}

      <ProjectList />
    </DefaultLayout>
  );
};

export default Create;
