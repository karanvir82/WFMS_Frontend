"use client";

import React from "react";
import ReimbursementAccessGate from "@/features/reimbursement/record/components/ReimbursementAccessGate";
import ReimbursementRecordsContainer from "@/features/reimbursement/record/components/ReimbursementRecordsContainer";

const ReimbursementPage: React.FC = () => {
  return (
    <ReimbursementAccessGate>
      {(accessProps) => (
        <ReimbursementRecordsContainer accessProps={accessProps} />
      )}
    </ReimbursementAccessGate>
  );
};

export default ReimbursementPage;
