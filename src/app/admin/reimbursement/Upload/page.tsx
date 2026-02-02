import React from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";

import ReimbursementSummary from "@/components/Admin/Reimbursement/ReburismentSummary";
import ReburismentBulkUpload from "@/components/Admin/Reimbursement/ReburismentBulkUpload";
export const metadata: Metadata = {
  title:
    "Onaqt WFMS",

  icons: {
    icon: "/images/favicon.ico", 
  },
};
const Create: React.FC = () => {
  return (
    <DefaultLayout>
      <ReburismentBulkUpload />
    </DefaultLayout>
  );
};

export default Create;
