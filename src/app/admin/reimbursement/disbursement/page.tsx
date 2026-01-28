import React from "react";
import { Metadata } from "next";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import DisbursementList from "@/components/Admin/Disbursement/DisbursementList";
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
        <DisbursementList />
    </DefaultLayout>
  );
};

export default Create;
