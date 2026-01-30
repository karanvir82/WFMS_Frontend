import React from "react";
import { EditableCell } from "../../AttendanceDetails/WorkDetailComponent/ReburismentTable/EditableInputField";
import { Column, TableBodyProps } from "@/types/WorkDetailTable";

export function TableBody<T>({
  columns,
  data,
  onDataChange,
}: TableBodyProps<T> & {
  onDataChange?: (data: T[]) => void;
}) {
  const handleChange = (rowIndex: number, field: keyof T, value: any) => {
    const updated = [...data];
    updated[rowIndex] = {
      ...updated[rowIndex],
      [field]: value,
    };
    onDataChange?.(updated);
  };

  const renderCellContent = (
    col: Column<T>,
    row: T,
    rowIndex: number
  ) => {
    // function accessor
    if (typeof col.accessor === "function") {
      return col.accessor(row, rowIndex);
    }

    const fieldName = col.accessor as keyof T;

    // ✅ Generic editable logic
    if (col.isEditable && col.canEdit?.(row)) {
      return (
        <EditableCell
          value={row[fieldName] as any}
          editable
          type={col.editableType}
          placeholder={col.placeholder}
          onChange={(value) =>
            handleChange(rowIndex, fieldName, value)
          }
        />
      );
    }

    // read-only
    return <span className="text-blue-light-8 opacity-50">{String(row[fieldName] ?? "-")}</span>;
  };

  return (
  <tbody>
    {data.length === 0 ? (
      <tr>
        <td
          colSpan={columns.length}
          className="py-2 text-center text-blue-light-8 opacity-60"
        >
          No records available
        </td>
      </tr>
    ) : (
      data.map((row, rowIndex) => (
        <tr key={rowIndex} className="border-b border-gray-14">
          {columns.map((col, colIndex) => (
            <td
              key={colIndex}
              className="px-2 py-1 text-center text-[15.71px]"
            >
              {renderCellContent(col, row, rowIndex)}
            </td>
          ))}
        </tr>
      ))
    )}
  </tbody>
);
}