import React from "react";

interface EditableCellProps {
  value: string | number | null | undefined;
  editable: boolean;
  type?: "text" | "number" | "textarea";
  placeholder?: string;
  onChange?: (value: string | number | "") => void;
}

export const EditableCell: React.FC<EditableCellProps> = ({
  value,
  editable,
  type = "text",
  placeholder = "Enter value",
  onChange,
}) => {
  const baseClasses =
    "w-36 text-[14px] bg-transparent px-3 text-center border-0 border-b border-gray-200 focus:outline-none focus:border-blue-500 resize-none  ";

  // Read-only mode
  if (!editable) {
    return (
      <span className="text-blue-light-8 opacity-50">
  {value === null || value === undefined || value === "" ? "-" : value}
</span>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const val = e.target.value;

    if (type === "number") {
      onChange?.(val === "" ? "" : Number(val));
    } else {
      onChange?.(val);
    }
  };

  const commonProps = {
    value: value ?? "",
    placeholder,
    className: baseClasses,
    onChange: handleChange,
  };

  return type === "textarea" ? (
    <textarea {...commonProps} />
  ) : (
    <input
      {...commonProps}
      type={type === "number" ? "number" : "text"}
      inputMode={type === "number" ? "numeric" : undefined}
    />
  );
};
