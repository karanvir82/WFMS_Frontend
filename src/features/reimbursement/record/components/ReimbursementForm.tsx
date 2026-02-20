"use client";

import React from "react";

import CreateClaimForm from "@/components/Admin/Reimbursement/ReburismentForm";
import type { ReimbursementFormProps } from "../types/reimbursement.types";

const ReimbursementForm: React.FC<ReimbursementFormProps> = (props) => {
  return <CreateClaimForm {...props} />;
};

export default ReimbursementForm;
