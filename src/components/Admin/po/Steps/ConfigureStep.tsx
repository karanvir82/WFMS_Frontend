import React, { useRef, useState } from "react";
import { getProject } from "@/lib/api/project/projectApi";
import { getCircle } from "@/lib/api/po/circleApi";
import * as XLSX from "xlsx";
import { usePOUploadStore } from "@/store/usePOUploadStore";
import { getType } from "@/lib/api/typeApi";
import { getActivity } from "@/lib/api/activity/activityApi";

interface ConfigureStepProps {
  onFileSelected: (file: File | null) => void;
}

const ConfigureStep: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedFile = usePOUploadStore((s) => s.selectedFile);
  const setSelectedFile = usePOUploadStore((s) => s.setSelectedFile);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file); 
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDownload = async () => {
    setLoading(true);

    const [projectsRes, circlesRes, typesRes, activitiesRes] = await Promise.all([
      getProject({ is_all: true }),
      getCircle({ is_all: true }),
      getType({ is_all: true }),
      getActivity({ is_all: true }),
    ]);

    const sampleCsv = await fetch("/samples/sample_purchase_order_file.csv").then(
      (res) => res.text()
    );

    const projects = (projectsRes.data?.projects || []).map((p: any) => ({
      "Project name": p.name || "N/A",
      "Company name": p.client?.company_name || "N/A",
      "GST number": p.client?.gst_number || "N/A",
    }));

    const circles = (circlesRes.data?.circles || []).map((c: any) => ({
      code: c.code,
      name: c.name,
    }));

    const types = (typesRes.data?.types || typesRes.data || []).map((t: any) => ({
      "Type name": t.name
    }));

    const activities = (activitiesRes.data?.activities || activitiesRes.data || []).map((a: any) => ({
      "Activity name": a.name
    }));

    const wb = XLSX.utils.book_new();

    const workbook = XLSX.read(sampleCsv, { type: "string" });
    const sampleSheet = workbook.Sheets[workbook.SheetNames[0]];
    XLSX.utils.book_append_sheet(wb, sampleSheet, "Sample Sites");

    const projectSheet = XLSX.utils.json_to_sheet(projects, {
      header: ["Project name", "Company name", "GST number"]
    });
    XLSX.utils.book_append_sheet(wb, projectSheet, "Projects");

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(circles),
      "Circles"
    );

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(types, { header: ["Type name"] }),
      "Types"
    );

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(activities, { header: ["Activity name"] }),
      "Activities"
    );

    XLSX.writeFile(wb, "po_bulk_upload_with_data.xlsx");
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center text-center mt-6 w-full px-4 sm:px-6 lg:px-8">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`w-full max-w-xl border-2 ${
          dragActive
            ? "border-[#1763D0] bg-[#E6F0FB]"
            : "border-dashed border-[#1763D0]"
        } rounded-xl p-6 sm:p-10 transition-all font-light`}
      >
        <div className="flex flex-col items-center gap-3 w-full">
          <img
            src="/images/icon/cloudUploadLogo.png"
            alt="cloud upload"
            className="w-12 h-12 sm:w-16 sm:h-16 mb-2 sm:mb-3"
          />

          <p className="text-black font-normal text-sm sm:text-base mb-1 sm:mb-3">
            Drag & Drop file to Import
          </p>

          <div className="flex gap-1 items-center">
            <label className="cursor-pointer flex gap-2 bg-[#1763D0] hover:bg-[#1454b0] text-white px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium items-center">
              <span>Choose File</span>
              <span className="bg-white text-[#1763D0] text-[8px] w-3 h-3 flex items-center justify-center rounded">
                +
              </span>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".csv,.tsv,.xls,.xlsx"
                onChange={handleFileChange}
              />
            </label>
          </div>

          {selectedFile && (
            <div className="flex items-center gap-2 mt-3 bg-[#F4F8FF] border border-[#C8DDFC] px-3 py-1.5 rounded-md text-sm text-black">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="#1763D0"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a2.625 2.625 0 00-2.625-2.625H7.125A2.625 2.625 0 004.5 11.625V14.25M7.5 9.75V6.375a2.625 2.625 0 012.625-2.625h3.75a2.625 2.625 0 012.625 2.625V9.75"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 14.25h18M8.25 17.25h7.5"
                />
              </svg>

              <span className="truncate max-w-[180px]">
                {selectedFile.name}
              </span>

              <button
                onClick={() => {
                  setSelectedFile(null);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className="ml-auto text-red-500 hover:bg-red-100 rounded-full w-5 h-5 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          )}

          <p className="text-xs text-[#8E8E8E] mt-2 leading-snug">
            Maximum file size: 25 MB <br />
            Supported Format: CSV, TSV, or XLS
          </p>
        </div>
      </div>

      <p className="text-[#8E8E8E] text-left text-xs sm:text-sm mt-6 max-w-xl leading-relaxed">
        Download a{" "}
        <a
          href="/samples/sample_purchase_order_file.csv"
          download
          className="text-[#1763D0] hover:underline"
        >
          sample CSV file
        </a>{" "}
        or{" "}
        <a
          href="/samples/sample_purchase_order_file.xlsx"
          download
          className="text-[#1763D0] hover:underline"
        >
          sample XLS file
        </a>{" "}
        and compare it to your import file to ensure the structure is correct
        for import.
      </p>

      <button
        onClick={handleDownload}
        disabled={loading}
        className="mt-4 bg-[#1763D0] hover:bg-[#1454b0] text-white px-4 py-2 rounded-md text-sm font-medium"
      >
        {loading
          ? "Preparing..."
          : "Download PO Import Reference File with Data"}
      </button>
    </div>
  );
};

export default ConfigureStep;
