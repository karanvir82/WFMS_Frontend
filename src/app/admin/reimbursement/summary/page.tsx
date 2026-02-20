import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";

import SummaryPage from "@/features/reimbursement/summary";

const Page: React.FC = () => {
  return (
    <DefaultLayout>
      <SummaryPage />
    </DefaultLayout>
  );
};

export default Page;
