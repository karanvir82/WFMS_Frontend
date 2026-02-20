import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import ReimbursementPage from "@/features/reimbursement/record";

const Page: React.FC = () => {
  return (
    <DefaultLayout>
      <ReimbursementPage /> 
    </DefaultLayout>
  );
};

export default Page;
