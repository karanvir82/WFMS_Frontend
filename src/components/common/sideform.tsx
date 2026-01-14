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
  onTitleClick?: () => void;
}

const SlideInForm: React.FC<SlideInFormProps> = ({
  open,
  onClose,
  title,
  children,
  onSubmit,
  submitText = "SUBMIT",
  cancelText = "CANCEL",
  onTitleClick,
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
        <div className="flex flex-col h-full">
          {/* Header - Fixed at top */}
          <div className="fixed top-0 left-0 right-0 z-10 bg-white border-b border-gray-8">
            <div className="flex items-center justify-between px-3 py-2.5 mt-12">
              <div className="flex items-center gap-2">
                {title?.includes(">") && (
                  <>
                    {/* Clickable "Create Claim" part */}
                    <button
                      onClick={onTitleClick}
                      className="text-base font-medium text-blue-light-7 hover:text-blue-light-6 hover:underline cursor-pointer"
                    >
                      Create Claim
                    </button>
                    {/* Arrow separator */}
                    <span className="text-gray-400 mx-1">›</span>
                    {/* Local/Outstation part (not clickable) */}
                    <span className="text-base font-medium text-blue-light-7">
                      {title.split(">")[1].trim()}
                    </span>
                  </>
                )}
                {!title?.includes(">") && (
                  <div className="text-base font-medium !important text-blue-light-7">
                    {title}
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-1 text-sm text-gray-light-10 border border-gray-light-8 hover:text-gray-600 rounded-sm hover:bg-gray-100"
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
          </div>

          {/* Form Content - Scrollable with padding for header and footer */}
          <div className="flex-1 overflow-y-auto pt-[70px] pb-[80px] px-3">
            {children}
          </div>

          {/* Footer - Fixed at bottom */}
          <div className="fixed bottom-0 left-0 right-0 z-10 bg-[#f3f3f3] border-t border-gray-light-8 px-3 py-3">
            <div className="flex justify-end space-x-1">
              <button
                type="button"
                onClick={onSubmit || onClose}
                className="px-4 py-1 text-sm font-medium text-white bg-blue-light-7 border border-transparent rounded-md hover:bg-blue-light-7 focus:outline-none focus:ring-offset-2 focus:ring-blue-light-7"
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
    </div>
  );
};

export default SlideInForm;
