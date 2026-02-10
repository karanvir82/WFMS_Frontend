"use client";

import { Camera, CheckCircle, X } from "lucide-react";
import { TextInput } from "@/components/common/FormField/InputText";
import { Button } from "../Admin/ui/button";


interface ExpenseActionRowProps {
  amount: string;
  setAmount: (val: string) => void;
  onAdd?: () => void;
  onCameraClick?: () => void;
  hasImage?: boolean;
  onRemoveImage?: () => void;
}

export const ExpenseActionRow = ({
  amount,
  setAmount,
  onAdd,
  hasImage,
  onCameraClick,
  onRemoveImage,
}: ExpenseActionRowProps) => {
  return (
    <div className="flex items-center gap-2">
      {/* Amount */}
      <TextInput
        type="number"
        placeholder="Amount"
        className="text-xs"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      {/* Receipt button */}
      {!hasImage ? (
        <Button
          variant="cross"
          size="xs"
          onClick={onCameraClick}
          leftIcon={<Camera size={20} className="text-blue-light-7"/>}
        />
      ) : (
        <div className="flex items-center  border border-green-500 text-green-600 pl-1 rounded  py-1 h-6">
          <CheckCircle size={14} />
          <span className=" ml-1 text-xs">Attached</span>

          <Button
            variant="cross"
            size="xxs"
            onClick={onRemoveImage}
            className="p-0 h-auto text-red-500 hover:text-red-600"
          >
            <X size={14} />
          </Button>
        </div>
      )}

      {/* Add expense */}
      <Button
        variant="secondary"
        size="xs"
        onClick={onAdd}
      >
        Add
      </Button>
    </div>
  );
};
