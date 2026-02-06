"use client";
import React from "react";
import Portal from "@/components/common/Portal";
import { Button } from "@/components/Admin/ui/button";
interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Yes, Clear",
  cancelText = "Cancel",
}) => {
  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4">
        <div className="bg-white rounded-lg w-full max-w-md shadow-lg">
          {/* Content */}
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="mt-2 text-sm text-gray-600">{message}</p>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 px-4 py-2 border-t border-gray-200">
            <Button
              variant="outline"
              size="sm"
              onClick={onCancel}
            >
              {cancelText}
            </Button>

            <Button
              variant="danger"
              size="sm"
              onClick={onConfirm}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  );
};
