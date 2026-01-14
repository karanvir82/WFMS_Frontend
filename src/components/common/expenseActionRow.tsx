"use client";

import { Camera } from "lucide-react";
import { TextInput } from "@/components/common/FormField/InputText";
import { ActionButton } from "@/components/common/Button";

interface ExpenseActionRowProps {
  amountPlaceholder?: string;
  addLabel?: string;
  containerClassName?: string;
  inputClassName?: string;
  onAdd?: () => void;
  onCameraClick?: () => void;
}

export const ExpenseActionRow = ({
  amountPlaceholder = "Amount",
  addLabel = "ADD",
  containerClassName = "flex items-center gap-2",
  inputClassName = "text-xs",
  onAdd,
  onCameraClick,
}: ExpenseActionRowProps) => {
  return (
    <div className={containerClassName}>
      <TextInput
        type="number"
        placeholder={amountPlaceholder}
        className={inputClassName}
      />

      <ActionButton className=" px-2 py-1" onClick={onCameraClick}>
        <Camera className="text-blue-light-7 w-7 h-7" />
      </ActionButton>

      <ActionButton
        className="bg-blue-light-7 -ml-2 text-white px-3 py-1 rounded"
        onClick={onAdd}
      >
        {addLabel}
      </ActionButton>
    </div>
  );
};
