"use client";

import React, { useState, useEffect } from "react";

interface ColumnConfig<T extends string> {
  key: T;
  label: string;
}

interface CustomizeColumnsModalProps<T extends string> {
  isOpen: boolean;
  onClose: () => void;
  columns: ColumnConfig<T>[];
  selectedColumns: T[];
  onSave: (columns: T[]) => void;
  title?: string;
}

export function CustomizeColumnsModal<T extends string>({
  isOpen,
  onClose,
  columns,
  selectedColumns,
  onSave,
  title = "Customize Columns",
}: CustomizeColumnsModalProps<T>) {
  const [tempColumns, setTempColumns] = useState<T[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Initialize temp columns when modal opens
  useEffect(() => {
    if (isOpen) {
      setTempColumns([...selectedColumns]);
    }
  }, [isOpen, selectedColumns]);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const updatedColumns = [...tempColumns];
    const [draggedItem] = updatedColumns.splice(draggedIndex, 1);
    updatedColumns.splice(dropIndex, 0, draggedItem);

    setTempColumns(updatedColumns);
    setDraggedIndex(null);
  };

  const toggleColumn = (columnKey: T) => {
    setTempColumns((prev) =>
      prev.includes(columnKey)
        ? prev.filter((c) => c !== columnKey)
        : [...prev, columnKey]
    );
  };

  const handleSubmit = () => {
    onSave(tempColumns);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4  flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center mb-1 mx-4">
          <h2 className="text-[18px] text-[#1763D0] font-medium">{title}</h2>
          <button
            className="text-[#A7A7A7] hover:text-gray-600 text-sm py-[2px] border border-[#e3e3e3] rounded px-2"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="h-px bg-[#e5edf9] mb-2"></div>

        {/* Main Content */}
        <div className="flex gap-3 flex-1 overflow-y-auto mx-4">
          {/* Available Columns */}
          <div className="w-1/2">
            <h3 className="font-normal text-black mb-3 text-[20px]">
              Available Columns
            </h3>
            <div className="space-y-1 max-h-90 overflow-y-auto p-2">
              {columns.map((col) => (
                <label
                  key={col.key}
                  className="flex items-center space-x-2 text-[14px] text-black font-normal cursor-pointer hover:bg-gray-50 p-1 rounded"
                >
                  <input
                    type="checkbox"
                    checked={tempColumns.includes(col.key)}
                    onChange={() => toggleColumn(col.key)}
                    className="border border-[#B5B5B5] shadow-[0px_4px_4px_0px_#BBBBBB] rounded"
                  />
                  <span>{col.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="w-px bg-[#e5edf9]"></div>

          {/* Selected Columns */}
          <div className="w-1/2">
            <h3 className="font-normal text-black text-[16px] mb-1">
              Selected Columns
            </h3>
            <div className="text-[10px] text-black font-light mb-1.5 ">
              Drag to Reorder
            </div>
            <div className="space-y-1 max-h-90 overflow-y-auto">
              {tempColumns.map((colKey, index) => {
                const col = columns.find((c) => c.key === colKey);
                return (
                  <div
                    key={colKey}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    className="flex w-fit gap-2 text-black border border-[#e3e3e3] font-normal text-[10px] items-center px-2 py-1 rounded-full cursor-move hover:bg-gray-50 bg-white"
                  >
                    <span className="cursor-move">{col?.label || colKey}</span>
                    <button
                      onClick={() => toggleColumn(colKey)}
                      className="text-[#A7A7A7] text-[8px] hover:text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-2 mt-4 px-4 pb-2">
          <button
            className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            onClick={handleSubmit}
            disabled={tempColumns.length === 0}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
