import React, { useState } from "react";

const ConfigureStep: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      console.log("Dropped file:", e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      console.log("Selected file:", e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center text-center mt-6 w-full px-4 sm:px-6 lg:px-8">
      {/* Drop Zone */}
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

          {/* Choose File Button */}
          <div className="flex gap-1 items-center">
            <label className="cursor-pointer flex gap-2 bg-[#1763D0] hover:bg-[#1454b0] text-white px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium items-center">
              <span>Choose File</span>
              <span className="bg-white text-[#1763D0] text-[8px] w-3 h-3 flex items-center justify-center rounded">
                +
              </span>
              <input
                type="file"
                className="hidden"
                accept=".csv,.tsv,.xls,.xlsx"
                onChange={handleFileChange}
              />
            </label>
          </div>

          <p className="text-xs text-[#8E8E8E] mt-2 leading-snug">
            Maximum file size: 25 MB <br />
            Supported Format: CSV, TSV, or XLS
          </p>
        </div>
      </div>

      {/* Info text */}
      <p className="text-[#8E8E8E] text-left text-xs sm:text-sm mt-6 max-w-xl leading-relaxed">
        Download a{" "}
        <a href="#" className="text-[#1763D0] hover:underline">
          sample CSV file
        </a>{" "}
        or{" "}
        <a href="#" className="text-[#1763D0] hover:underline">
          sample XLS file
        </a>{" "}
        and compare it to your import file to ensure the structure is correct
        for import.
      </p>
    </div>
  );
};

export default ConfigureStep;
