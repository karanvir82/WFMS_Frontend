import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";

import ReimbursementSummary from "@/components/Admin/Reimbursement/ReburismentSummary";
import UploadWizard from "@/components/Admin/BulkUpload/BulkUpload";
import ReburismentBulkUpload from "@/components/Admin/Reimbursement/ReburismentBulkUpload";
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

      <ReburismentBulkUpload />
    </DefaultLayout>
  );
};

export default Create;
