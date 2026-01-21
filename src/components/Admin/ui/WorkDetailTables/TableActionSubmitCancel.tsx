// components/common/TableActions.tsx
import React from "react";
import { Button } from "../button";

interface TableActionsProps {
  show?: boolean;
  isSubmitting?: boolean;
  onSubmit?: () => void;
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
}

export const TableActions: React.FC<TableActionsProps> = ({
  show = true,
  isSubmitting = false,
  onSubmit,
  onCancel,
  submitLabel = "Submit",
  cancelLabel = "Cancel",
}) => {
  if (!show) return null;

  return (
    <div className="flex justify-start gap-3 mt-3 px-2 py-2.5 bg-gray-11">
         <Button
        variant="secondary"
        size="md"
        isLoading={isSubmitting}
        onClick={onSubmit}
      >
        {submitLabel}
      </Button>
      <Button
        variant="outline"
        size="md"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        {cancelLabel}
      </Button>

     
    </div>
  );
};
