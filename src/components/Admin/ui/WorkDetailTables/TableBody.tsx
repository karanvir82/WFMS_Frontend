// components/TableBody.tsx
import React from "react";
import { EditableCell } from "../../AttendanceDetails/WorkDetailComponent/ReburismentTable/EditableInputField";
import { Column ,TableBodyProps} from "@/types/WorkDetailTable";



export function TableBody<T>({
  columns,
  data,
  permissions = {},
  onDataChange,
}: TableBodyProps<T> & {
  onDataChange?: (data: T[]) => void;
}) {

const canEditField = (row: T, field: keyof T) => {
  if (permissions.isAdmin) return true;

  const pmApprovedAmount = (row as any).pmApprovedAmount;

  // PM can edit ONLY if PM approval is null
  if (permissions.isPM) {
    return (
      pmApprovedAmount == null &&
      (field === "pmApprovedAmount" || field === "pmRemarks")
    );
  }

  // DH can edit ONLY if PM approval exists
  if (permissions.isDH) {
    return (
      pmApprovedAmount != null &&
      (field === "dhApprovedAmount" || field === "dhRemarks")
    );
  }

  return false;
};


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

    // editable only if allowed
   if (col.isEditable && canEditField(row, fieldName)) {
  return (
    <EditableCell
      value={row[fieldName] as any}
      editable
      type={col.editableType}
      onChange={(value) =>
        handleChange(rowIndex, fieldName, value)
      }
    />
  );
}


    // read-only
return <span>{String(row[fieldName] ?? "-")}</span>;

  };

  return (
    <tbody>
      {data.map((row, rowIndex) => (
        <tr key={rowIndex} className="border-b border-gray-14">
          {columns.map((col, colIndex) => (
            <td key={colIndex} className="px-2 py-1 text-center text-[15.71px] ">
              {renderCellContent(col, row, rowIndex)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
