import React from "react";
import DefaultLayout from "@/components/Layouts/DefaultLaout";
import { ReimbursementBulkUploadPage } from "@/features/reimbursement/bulk-upload";

const Create: React.FC = () => {
  return (
    <DefaultLayout>
      <ReimbursementBulkUploadPage />
    </DefaultLayout>
  );
};

export default Create;
