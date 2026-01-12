"use client";
import React from "react";

interface SlideInFormProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  onSubmit?: () => void;
  submitText?: string;
  cancelText?: string;
}

const SlideInForm: React.FC<SlideInFormProps> = ({
  open,
  onClose,
  title,
  children,
  onSubmit,
  submitText = "SUBMIT",
  cancelText = "CANCEL",
}) => {
  return (
    <div
      className={`fixed inset-0 z-50 transition-all duration-300 ${
        open ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 ${
          open ? "bg-opacity-50" : "bg-opacity-0"
        }`}
        onClick={onClose}
      ></div>

      {/* Side Form */}
      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-[400px] md:w-[480px] max-w-[90vw] bg-white shadow-xl transform transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full mt-12">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#e3e3e3] bg-white">
            <div className="text-[16px] font-medium !important text-[#1763D0]">
              {title}
            </div>
            <button
              onClick={onClose}
              className="p-1 text-sm text-[#A7A7A7] border border-[#e3e3e3] hover:text-gray-600 rounded-sm hover:bg-gray-100"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Form Content */}
          <div className="flex-1 px-3 py-1 overflow-y-auto">{children}</div>

          {/* Footer Buttons */}
          <div className="flex justify-end space-x-1 px-3 py-3 border-t border-[#e3e3e3] bg-[#f3f3f3]">
            <button
              type="button"
              onClick={onSubmit || onClose}
              className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0]"
            >
              {submitText}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlideInForm;
