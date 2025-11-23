"use client";
import React, { useState } from "react";
import { PreviewStepProps } from "@/types/BulkUpload";
import { PreviewRowLayout } from "@/components/BulkUpload/PreviewRowLayout";

const PreviewStep: React.FC<PreviewStepProps> = ({ previewData, onImport }) => {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };
  console.log("prevdataaaaaaaaaa", previewData)
  return (
    <div className="w-full bg-white mt-4 sm:mt-6">
      <div className="bg-[#E9F2FF] border border-[#C8DDFC] rounded-md px-4 py-2 text-[#6C6C6C] mb-6">
        <span className="bg-[#1763D0] text-white text-xs rounded-full w-4 h-4 inline-flex items-center justify-center mr-2">
          !
        </span>
        {previewData?.ready_to_insert} of {previewData?.total_rows} Sites in your file are ready to be imported.
      </div>

      {/* Summary Rows */}
      <div className="space-y-3">
        <p className="font-normal text-lg text-black ml-5">{`Sites that are ready to be imported - ${previewData?.ready_to_insert ?? 0}`}</p>
        
        <PreviewRowLayout
          label={`No. of Records skipped - ${previewData?.skipped_rows ?? 0}`}
          sectionKey="skipped"
          openSection={openSection}
          toggleSection={toggleSection}
          details={previewData?.logs?.filter((l) => l.status !== "ok") || []}
          previewData={previewData} 
        />

        <PreviewRowLayout
          label={`Unmapped Fields (${previewData?.unmapped_columns?.length || 0})`}
          sectionKey="unmapped"
          openSection={openSection}
          toggleSection={toggleSection}
          details={previewData?.unmapped_columns || []}
          previewData={previewData}
        />
      </div>

      {/* Import Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={() =>
            onImport({
              file_id: previewData?.file_id,
              mapped_columns: previewData?.mapped_columns,
            })
          }
          className="px-5 py-2 bg-[#1763D0] text-white rounded-md"
        >
          Import
        </button>
      </div>
    </div>
  );
};

export default PreviewStep;


