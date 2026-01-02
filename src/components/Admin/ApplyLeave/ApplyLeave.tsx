"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from "react";
import {
  PlusCircle,
  MoreHorizontal,
  ChevronDown,
  Camera,
  Pencil,
  Upload,
  RefreshCw,
  XCircle,
  Loader2,
  Calendar, // Imported for loading state
} from "lucide-react";

import { useApplyLeave } from "@/hooks/useApplyLeave"; // Import the hook
import { toast } from "sonner"; // Assuming you use sonner or similar for toasts
import { ExportIcon, ImportIcon, MenuButtonIcon } from "../svg/svg";

type LeaveType =
  | "sick leave"
  | "casual leave"
  | "paid leave"
  | "unpaid leave"
  | "emergency leave"; // Capitalized to match likely API requirements
type DayType = "full" | "firsthalf" | "secondhalf";

// Helper: Convert Base64 Data URL to Blob for upload
const dataURLtoBlob = (dataurl: string) => {
  const arr = dataurl.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

export default function ApplyLeavePage() {
  const [leaveType, setLeaveType] = useState<LeaveType>("sick leave");
  // const [dayType, setDayType] = useState<DayType>('full'); // Not used in API payload, keeping if needed for logic

  // Date State
  const today = new Date().toISOString().split("T")[0];
  const [fromDate, setFromDate] = useState<string>(today);
  const [toDate, setToDate] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Camera & Receipt State
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>("");

  // Refs
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toDateRef = useRef<HTMLInputElement>(null);
  const fromDateRef = useRef<HTMLInputElement>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const LEAVE_TYPES = [
    { key: "sick leave", label: "Sick Leave" },
    { key: "casual leave", label: "Casual Leave" },
    { key: "paid leave", label: "Paid Leave" },
    { key: "unpaid leave", label: "Unpaid Leave" },
    { key: "emergency leave", label: "Emergency Leave" },
  ] as const;

  // Hook Integration
  const { mutate: applyLeave, isPending } = useApplyLeave({
    onSuccess: (data) => {
      toast.success("Leave applied successfully!");
      // Reset form logic...
    },
    onError: (error) => {
      // This will now print: "Leave dates overlap with an existing leave application."
      toast.error(error.message || "Failed to apply leave. Please try again.");
    },
  });

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // --- Handlers ---

  const handleFromDateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newFromDate = e.target.value;
    setFromDate(newFromDate);
    if (toDate && toDate < newFromDate) {
      setToDate("");
    }
  };

  // Attachment (File Upload) Logic
  const handleAttachmentClick = () => {
    if (attachmentInputRef.current) {
      attachmentInputRef.current.click();
    }
  };

  const handleAttachmentChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setReceiptPreview(null); // Clear camera preview if file is selected
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleImport = () => {
    setIsMenuOpen(false);
  };

  const handleExport = () => {
    setIsMenuOpen(false);
  };

  // --- Camera Logic ---
  const startCamera = async () => {
    setCameraError("");
    setReceiptPreview(null);
    setSelectedFile(null); // Clear file upload if camera is used
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setIsCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch (err) {
      console.error("Camera Error:", err);
      setCameraError("Access denied");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video.videoWidth === 0 || video.videoHeight === 0) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const photoUrl = canvas.toDataURL("image/png");
        setReceiptPreview(photoUrl);
        stopCamera();
      }
    }
  };

  const handleRetake = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReceiptPreview(null);
    startCamera();
  };

  const handleCancelCamera = (e: React.MouseEvent) => {
    e.stopPropagation();
    stopCamera();
  };

  // --- Submit Handler ---
  const handleSubmit = () => {
    if (!fromDate || !toDate) {
      toast.error("Please select both From and To dates");
      return;
    }

    let finalAttachment: File | Blob | null = selectedFile;

    // If we have a receipt preview from camera (and no file selected), convert it to blob
    if (receiptPreview && !selectedFile) {
      finalAttachment = dataURLtoBlob(receiptPreview);
    }

    applyLeave({
      leave_type: leaveType,
      from_date: fromDate,
      to_date: toDate,
      reason: reason,
      attachment: finalAttachment,
    });
  };

  return (
    <div className="pb-10">
      <canvas ref={canvasRef} className="hidden"></canvas>

      {/* Add this style tag at the top of your return */}
      <style jsx global>{`
        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0;
        }
      `}</style>

      <div className="flex-1">
        <div className="flex justify-between items-start mb-4 -mt-2.5">
          <div>
            <h2 className="text-xl 2xl:text-2xl font-medium flex items-center gap-1 text-black mb-2">
              Apply for leave
            </h2>
            <p className="text-sm 2xl:text-base text-black font-normal mt-1">
              You have 12 casual leaves in your account.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative bg-[#fafafa] main-menu">
              <button
                onClick={toggleMenu}
                className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <MoreHorizontal className="w-4 h-4 rotate-90" />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
                  <div className="py-1">
                    <button
                      onClick={handleImport}
                      className="w-full text-left px-4 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <div className="flex gap-2">
                        <div>
                          <ImportIcon className="w-3.5 h-3.5 font-normal mt-1 text-blue-600" />
                        </div>
                        <div>Import</div>
                      </div>
                    </button>
                    <button
                      onClick={handleExport}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <div className="flex gap-2">
                        <div>
                          <ExportIcon className="w-3.5 h-3.5 mt-1 text-blue-600 font-normal" />
                        </div>
                        <div>Export</div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 w-full max-w-2xl bg-white py-2">
          {/* Leave Type */}
          <div className="grid grid-cols-1 gap-22">
            <div>
              <label className=" text-sm 2xl:text-base font-medium text-black mb-2 ">
                LEAVE TYPE
              </label>
              <div className="flex gap-6.5 text-sm mt-2">
                {LEAVE_TYPES.map(({ key, label }) => {
                  const isSelected = leaveType === key;

                  return (
                    <label
                      key={key}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? "border-[#0E3A7A] border-[4px]"
                            : "border-[#b1b1b1]"
                        }`}
                      ></div>

                      <input
                        type="radio"
                        name="leaveType"
                        className="hidden"
                        checked={isSelected}
                        onChange={() => setLeaveType(key)}
                      />

                      <span
                        className={`font-normal text-sm ${
                          isSelected ? "text-black" : "text-[#b1b1b1]"
                        }`}
                      >
                        {label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-22">
            {/* FROM */}
            <div>
              <label className="block text-[14px] text-black font-normal mb-1">
                From
              </label>

              <div className="relative">
                <input
                  ref={fromDateRef}
                  type="date"
                  min={today}
                  value={fromDate}
                  onChange={handleFromDateChange}
                  className={`w-full border border-[#e3e3e3] rounded p-2 pr-10 text-sm
          focus:outline-none focus:border-blue-500
          ${fromDate ? "text-black font-light" : "text-[#b1b1b1]"}
        `}
                />

                <button
                  type="button"
                  onClick={() => fromDateRef.current?.showPicker()}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 text-[#b1b1b1] hover:text-black ${fromDate ? "text-black" : "text-[#b1b1b1]"}`}
                >
                  <Calendar size={18} />
                </button>
              </div>
            </div>

            {/* TO */}
            <div>
              <label className="block text-[14px] text-black font-normal mb-1">
                To
              </label>

              <div className="relative">
                <input
                  ref={toDateRef}
                  type="date"
                  min={fromDate}
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className={`w-full border border-[#e3e3e3] rounded p-2 pr-10 text-sm
          focus:outline-none focus:border-blue-500
          ${toDate ? "text-black font-light" : "text-[#b1b1b1]"}
        `}
                />

                <button
                  type="button"
                  onClick={() => toDateRef.current?.showPicker()}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 text-[#b1b1b1] hover:text-black ${toDate ? "text-black" : "text-[#b1b1b1]"}`}
                >
                  <Calendar size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-normal text-black mb-1 ">
              REASON
            </label>
            <div className="relative">
              <textarea
                placeholder="Type here leave reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-[#e3e3e3] rounded p-3 h-32 resize-none focus:outline-none focus:border-blue-500 placeholder-[#b1b1b1] text-sm text-black font-normal"
              ></textarea>
              <Pencil
                size={16}
                className="absolute bottom-4 right-4 text-gray-400"
              />
            </div>
          </div>

          {/* Attachment (File) */}
          <div>
            <input
              type="file"
              ref={attachmentInputRef}
              onChange={handleAttachmentChange}
              className="hidden"
            />
            <div
              onClick={handleAttachmentClick}
              className="flex border border-gray-200 rounded overflow-hidden cursor-pointer hover:border-blue-300 transition-colors group"
            >
              <div className="bg-[#EDF4FF] px-4 py-3 text-[#0E3A7A] font-normal text-sm min-w-[160px] group-hover:bg-blue-100 transition-colors">
                Attachment(Optional)
              </div>
              <div
                className={`flex-1 px-4 py-3 text-sm bg-white flex items-center justify-between ${selectedFile ? "text-black font-normal" : "text-[#b1b1b1]"}`}
              >
                <span>
                  {selectedFile ? selectedFile.name : "No file selected"}
                </span>
                <Upload size={16} className="text-[#b1b1b1]" />
              </div>
            </div>
          </div>

          {/* Camera */}
          <div className="flex justify-center mt-2">
            <div className="text-center mt-6 mb-4">
              <div
                className={`w-32 h-24 border-2 border-dashed rounded flex items-center justify-center cursor-pointer transition-colors mx-auto mb-2 overflow-hidden relative 
                  ${isCameraOpen ? "border-red-400 bg-black" : "border-blue-400 hover:bg-blue-50"}
                  ${receiptPreview ? "border-solid border-blue-500" : ""}
                `}
                onClick={
                  !isCameraOpen && !receiptPreview ? startCamera : undefined
                }
              >
                {receiptPreview && (
                  <div className="relative w-full h-full group">
                    <img
                      src={receiptPreview}
                      alt="Receipt"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={handleRetake}
                    >
                      <div className="flex flex-col items-center text-white">
                        <RefreshCw size={20} />
                        <span className="text-[10px] font-bold">Retake</span>
                      </div>
                    </div>
                  </div>
                )}

                {isCameraOpen && !receiptPreview && (
                  <div
                    className="relative w-full h-full"
                    onClick={capturePhoto}
                  >
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1 w-full text-center pointer-events-none">
                      <span className="text-[10px] bg-red-600/80 text-white px-2 py-0.5 rounded-full animate-pulse">
                        Tap to Capture
                      </span>
                    </div>
                  </div>
                )}

                {!isCameraOpen && !receiptPreview && (
                  <div className="flex flex-col items-center pointer-events-none">
                    <Camera size={32} className="text-blue-600 mb-1" />
                    {cameraError && (
                      <span className="text-[10px] text-red-500 font-bold">
                        {cameraError}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-2">
                <span className="text-black font-normal text-sm">Receipt</span>
                {isCameraOpen && (
                  <button
                    onClick={handleCancelCamera}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    <XCircle size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="fixed bottom-0 left-46 right-[13px] 2xl:right-0

 bg-[#F3F3F3] border-t border-[#e3e3e3] z-50"
      >
        <div className="flex justify-end gap-4 p-3">
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0]
                 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? "Applying..." : "Apply Leave"}
          </button>

          <button
            className="px-4 py-1 text-sm font-medium text-black bg-white
                       border border-[#e3e3e3] rounded-md"
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
}
