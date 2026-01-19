// components/TableBody.tsx
import React from "react";
import { EditableCell } from "../../AttendanceDetails/WorkDetailComponent/ReburismentTable/EditableInputField";
import { Column ,TableBodyProps} from "@/types/WorkDetailTable";




export function TableBody<T>({ columns, data, onDataChange }: TableBodyProps<T>) {
  const handleChange = (rowIndex: number, field: keyof T, value: any) => {
    const newData = [...data];
    newData[rowIndex] = {
      ...newData[rowIndex],
      [field]: value
    };
    onDataChange?.(newData);
  };

  const renderCellContent = (
    col: Column<T>,
    row: T,
    rowIndex: number,
    colIndex: number
  ) => {
    // Handle function accessor
    if (typeof col.accessor === "function") {
      return col.accessor(row, rowIndex, (field, value) => handleChange(rowIndex, field, value));
    }
    
    // Handle string/key accessor
    const fieldName = col.accessor as keyof T;
    
    // Handle editable cells
    if (col.isEditable) {
      return (
         <EditableCell
      value={row[fieldName] as string | number}
      editable
      type={col.editableType}
      placeholder={
        
        (col.editableType === "number"
          ? "Enter amount"
          : "Enter remarks")
      }
      onChange={(value) => handleChange(rowIndex, fieldName, value)}
    />
      );
    }
    
    // Handle non-editable cells
    return String(row[fieldName] ?? "");
  };
  const getDefaultCellClass = (colIndex: number) => {
    if (colIndex === 0) {
      // Sr.No.
      return "text-black font-semibold";
    }
    // All other columns
    else if (colIndex !== columns.length - 1 && colIndex !== 0) {
      return "text-[#071c50] opacity-50 font-normal";
    }
    else return "";
  };
  return (
    <tbody>
      {data.map((row, rowIndex) => (
        <tr key={rowIndex} className="border-b">
          {columns.map((col, colIndex) => (
          <td
              key={colIndex}
              className={`px-2 py-2 text-center text-[15.71px] align-middle ${getDefaultCellClass(
                colIndex
              )}`}
            >

              {renderCellContent(col, row, rowIndex, colIndex)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}