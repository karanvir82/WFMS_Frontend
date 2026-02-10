import React from "react";
import { EditableCell } from "../../AttendanceDetails/WorkDetailComponent/ReburismentTable/EditableInputField";
import { Column, TableBodyProps } from "@/types/WorkDetailTable";


const ShimmerCell = () => (
  <div className="h-4 w-full rounded bg-gray-200 animate-pulse" />
);

const ShimmerRow = ({ columns }: { columns: number }) => (
  <tr className="border-b border-gray-14">
    {Array.from({ length: columns }).map((_, i) => (
      <td key={i} className="px-2 py-2">
        <ShimmerCell />
      </td>
    ))}
  </tr>
);

export function TableBody<T>({
  columns,
  data,
  onDataChange,
  renderExpandedRow,
  isLoading=false
}: TableBodyProps<T> & {
  onDataChange?: (data: T[]) => void;
}) {
  const [expandedRows, setExpandedRows] = React.useState<number[]>([]);

  const toggleRow = (index: number) => {
    setExpandedRows((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  const handleChange = (
    rowIndex: number,
    field: keyof T,
    value: any
  ) => {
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
    // JSX / icon / custom accessor
    if (typeof col.accessor === "function") {
      return col.accessor(row, rowIndex);
    }

    const fieldName = col.accessor as keyof T;
    const value = row[fieldName];

    // ✅ EDITABLE LOGIC
    if (col.isEditable && col.canEdit?.(row)) {
      // Auto-initialize PM/DH approved amounts with row.amount when empty
      if (
        (fieldName === ("pmApprovedAmount" as keyof T) ||
          fieldName === ("dhApprovedAmount" as keyof T)) &&
        (value === null || value === undefined || value === "")
      ) {
        const defaultVal = (row as any).amount;
        if (defaultVal != null) {
          // write initial value back to parent data so it's persisted
          handleChange(rowIndex, fieldName, defaultVal);
          // render editable cell with the default value for immediate UX
          return (
            <EditableCell
              value={defaultVal as any}
              editable
              type={col.editableType}
              placeholder={col.placeholder}
              onChange={(val) => handleChange(rowIndex, fieldName, val)}
            />
          );
        }
      }

      return (
        <EditableCell
          value={value as any}
          editable
          type={col.editableType}
          placeholder={col.placeholder}
          onChange={(val) =>
            handleChange(rowIndex, fieldName, val)
          }
        />
      );
    }

    // Read-only fallback
    return (
      <span className="text-blue-light-8 opacity-50">
      {value === "" || value == null ? "-" : String(value)}

      </span>
    );
  };

  return (
    <tbody>
         {isLoading ? (
      <>
        {Array.from({ length: 5 }).map((_, i) => (
          <ShimmerRow key={i} columns={columns.length} />
        ))}
      </>
    ) : data.length === 0 ? (
      <tr>
        <td
          colSpan={columns.length}
          className="py-2 text-center text-blue-light-8 opacity-60"
        >
          No records available
        </td>
      </tr>
    ) : (
        data.map((row, rowIndex) => {
          const isExpanded = expandedRows.includes(rowIndex);

          return (
            <React.Fragment key={rowIndex}>
              {/* MAIN ROW */}
              <tr
                className="border-b border-gray-14 cursor-pointer"
                onClick={() =>
                  renderExpandedRow && toggleRow(rowIndex)
                }
              >
                {columns.map((col, colIndex) => (
                  <td
                    key={colIndex}
                    className="px-2 py-1 text-center text-[15.71px]"
                  >
                    {renderCellContent(col, row, rowIndex)}
                  </td>
                ))}
              </tr>

              {/* EXPANDED ROW */}
              {renderExpandedRow && isExpanded && (
                <tr>
                  <td colSpan={columns.length} className="p-0">
                    {renderExpandedRow(row, rowIndex, handleChange)}
                  </td>
                </tr>
              )}
            </React.Fragment>
          );
        })
      )}
    </tbody>
  );
}
