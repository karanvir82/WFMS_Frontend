import React from "react";

interface EditableCellProps {
  value: string | number | null | undefined;
  editable: boolean;
  type?: "text" | "number" | "textarea";
  placeholder?: string;
  onChange?: (value: string | number) => void;
}

export const EditableCell: React.FC<EditableCellProps> = ({
  value,
  editable,
  type = "text",
  placeholder = "Enter value",
  onChange,
}) => {
  const baseClasses =
    "w-36 text-[14px]  bg-transparent  px-3 text-center border-0 border-b border-gray-200 focus:outline-none focus:border-blue-500 resize-none";

  // Display-only mode
  if (!editable) {
    return (
      <div className="flex items-center h-[32px]  justify-center">
        <span>{value ?? "-"}</span>
      </div>
    );
  }

  const commonProps = {
    value: value ?? "",
    placeholder,
    className: baseClasses,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange?.(
        type === "number" ? Number(e.target.value) : e.target.value
      ),
  };

  // Render textarea OR input dynamically
  return type === "textarea" ? (
    <textarea {...commonProps} />
  ) : (
    <input
      {...commonProps}
      type={type === "number" ? "number" : "text"}
    />
  );
};
