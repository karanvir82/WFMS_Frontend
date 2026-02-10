"use client";
import React from "react";

interface Props {
  canSubmit: boolean;
  onCancel?: () => void;
  onSubmit?: () => void;
}

const ClaimFooter: React.FC<Props> = ({ canSubmit, onCancel, onSubmit }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 bg-[#f3f3f3] border-t border-gray-light-8 px-3 py-3">
      <div className="flex justify-end space-x-2">
        <button
          type="button"
          onClick={() => onCancel?.()}
          className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => onSubmit?.()}
          className="px-4 py-1 text-sm font-medium text-white bg-blue-light-7 rounded-md disabled:opacity-50"
        >
          Submit
        </button>
      </div>
    </div>
  );
};

export default ClaimFooter;
