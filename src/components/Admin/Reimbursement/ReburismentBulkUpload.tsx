"use client";
import React from "react";

import UploadWizard from "../BulkUpload/BulkUpload";
import { REIMBURSEMENT_UPLOAD_CONFIG } from "@/types/BulkUpload/Config/RemburismentBulk";
const ReburismentBulkUpload: React.FC = () => {
  return (<>
 

<UploadWizard config={REIMBURSEMENT_UPLOAD_CONFIG} startStep={1} />

    </>
  );
};

export default ReburismentBulkUpload;