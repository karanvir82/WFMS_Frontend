"use client";

import React, { useRef, useState } from "react";
import { DatePicker } from "rsuite";
import "rsuite/dist/rsuite.min.css";

interface ExportAttendanceModalProps {
    open: boolean;
    onClose: () => void;
    onExport: (payload: {
        from_date: string;
        to_date: string;
        file_type: "csv" | "xls";
    }) => Promise<void> | void;
}
const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export default function ExportAttendanceModal({
    open,
    onClose,
    onExport,
}: ExportAttendanceModalProps) {
    const [fromDate, setFromDate] = useState<Date | null>(null);
    const [toDate, setToDate] = useState<Date | null>(null);
    const [fileType, setFileType] = useState<"csv" | "xls">("xls");
    const [isExporting, setIsExporting] = useState(false);

    const toPickerRef = useRef<any>(null);

    if (!open) return null;
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const handleFromChange = (date: Date | null) => {
        setFromDate(date);

        // 🔥 Auto-focus To date picker
        if (date) {
            setTimeout(() => {
                toPickerRef.current?.open();
            }, 100);
        }
    };

    const handleExport = async () => {
        if (!fromDate || !toDate) return;

        try {
            setIsExporting(true);

         await onExport({
    from_date: formatLocalDate(fromDate),
    to_date: formatLocalDate(toDate),
    file_type: fileType,
});

            // ✅ RESET AFTER SUCCESSFUL EXPORT
            setFromDate(null);
            setToDate(null);
            setFileType("xls"); // optional: reset to default
            // onClose(); // optional: auto-close modal after export

        } finally {
            setIsExporting(false);
        }
    };


    return (
        <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center">
            <div className="bg-white w-[520px] p rounded shadow-lg relative z-[10000]">
                {/* Header */}
                <div className="px-4 py-4 text-white font-medium text-3xl bg-gradient-to-r from-[#196ADF] to-[#0E3A79]">
                    Export data
                </div>

                {/* Body */}
                <div className="py-4 px-5 space-y-9">
                    {/* Date Range */}
                    <div>
                        <label className="block text-xl font-normal mb-2 text-black">
                            Date Range
                        </label>

                        <div className="flex gap-3">
                            {/* FROM */}
                            <div className="flex-1">
                                <label className="block text-base font-normal text-black mb-1">From</label>
                                <DatePicker
                                    value={fromDate}
                                    onChange={handleFromChange}
                                    format="dd-MM-yyyy"
                                    placement="bottomStart"
                                    oneTap
                                    shouldDisableDate={(date) => {
                                        if (!date) return false;
                                        return date > today;
                                    }}
                                    container={() => document.body}
                                    style={{ width: "100%" }}
                                />
                            </div>

                            {/* TO */}
                            <div className="flex-1">
                                <label className="block text-base font-normal text-black mb-1">To</label>
                                <DatePicker
                                    ref={toPickerRef}
                                    value={toDate}
                                    onChange={setToDate}
                                    format="dd-MM-yyyy"
                                    placement="bottomStart"
                                    oneTap
                                    shouldDisableDate={(date) => {
                                        if (!date) return false;
                                        return date > today;
                                    }}
                                    container={() => document.body}
                                    style={{ width: "100%" }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* File Type */}
                    <div className="mt-11">
                        <label className="block text-xl font-normal mb-2 text-black">
                            File Type
                        </label>

                        <div className="flex gap-6">
                            <label className="flex items-center gap-2">
                                <input
                                    type="radio"
                                    checked={fileType === "xls"}
                                    onChange={() => setFileType("xls")}
                                    disabled={isExporting}
                                />
                                XLS
                            </label>

                            <label className="flex items-center gap-2">
                                <input
                                    type="radio"
                                    checked={fileType === "csv"}
                                    onChange={() => setFileType("csv")}
                                    disabled={isExporting}
                                />
                                CSV
                            </label>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-4 py-3 bg-gray-50">
                    <button
                        onClick={onClose}
                        disabled={isExporting}
                        className="px-4 py-1 border rounded disabled:opacity-50"
                    >
                        CANCEL
                    </button>
                    <button
                        disabled={!fromDate || !toDate || isExporting}
                        onClick={handleExport}
                        className="px-4 py-1 bg-[#1763D0] text-white rounded disabled:opacity-50 flex items-center gap-2"
                    >
                        {isExporting && (
                            <svg
                                className="animate-spin h-4 w-4 text-white"
                                viewBox="0 0 24 24"
                            >
                                <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                    fill="none"
                                />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8v2a6 6 0 00-6 6H4z"
                                />
                            </svg>
                        )}
                        {isExporting ? "Exporting..." : "EXPORT"}
                    </button>
                </div>
            </div>
        </div>
    );
}
