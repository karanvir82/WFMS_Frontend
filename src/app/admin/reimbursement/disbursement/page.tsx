import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import DisbursementPage from "@/features/reimbursement/disbursement";

const Page: React.FC = () => {
  return (
    <DefaultLayout>
        <DisbursementPage />
    </DefaultLayout>
  );
};

export default Page;
