"use client";
import React, { useState, useEffect } from "react";

interface Column {
  key: string;
  label: string;
}

interface ColumnCustomizerProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  allColumns: Column[];
  selectedColumns: string[];
  setSelectedColumns: (columns: string[]) => void;
}

const ColumnCustomizer: React.FC<ColumnCustomizerProps> = ({
  showModal,
  setShowModal,
  allColumns,
  selectedColumns,
  setSelectedColumns,
}) => {
  const [tempColumns, setTempColumns] = useState<string[]>([]);

  // Initialize temp columns when modal opens
  useEffect(() => {
    if (showModal) {
      setTempColumns([...selectedColumns]);
    }
  }, [showModal, selectedColumns]);

  const handleCheckboxChange = (colKey: string, checked: boolean) => {
    if (checked) {
      setTempColumns((prev) => [...prev, colKey]);
    } else {
      setTempColumns((prev) => prev.filter((c) => c !== colKey));
    }
  };

  const handleRemoveColumn = (colKey: string) => {
    setTempColumns((prev) => prev.filter((c) => c !== colKey));
  };

  const handleDragStart = (e: React.DragEvent, idx: number) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", idx.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, toIdx: number) => {
    e.preventDefault();
    const fromIdx = Number(e.dataTransfer.getData("text/plain"));
    if (fromIdx === toIdx) return;

    setTempColumns((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(fromIdx, 1);
      updated.splice(toIdx, 0, removed);
      return updated;
    });
  };

  const handleSubmit = () => {
    setSelectedColumns(tempColumns);
    setShowModal(false);
  };

  if (!showModal) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-lg shadow-lg w-[550px] h-[80vh] pt-4 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center mb-1 mx-4">
          <h2 className="text-[18px] text-[#1763D0] font-medium">
            Customize Columns
          </h2>
          <button
            className="text-[#A7A7A7] hover:text-gray-600 text-sm py-[2px] border border-[#e3e3e3] rounded px-2"
            onClick={() => setShowModal(false)}
          >
            ✕
          </button>
        </div>

        {/* Divider below heading */}
        <div className="h-px bg-[#e5edf9] mb-2"></div>

        {/* Main Content */}
        <div className="flex gap-3 flex-1 overflow-y-auto mx-4">
          {/* Available Columns */}
          <div className="w-1/2">
            <h3 className="font-normal text-black mb-3 text-md">
              Available Columns
            </h3>
            <div className="space-y-1 max-h-64 overflow-y-auto p-2">
              {allColumns.map((col) => (
                <label
                  key={col.key}
                  className="flex items-center space-x-2 text-[14px] text-black font-normal"
                >
                  <input
                    type="checkbox"
                    checked={tempColumns.includes(col.key)}
                    onChange={(e) =>
                      handleCheckboxChange(col.key, e.target.checked)
                    }
                    className="border border-[#B5B5B5] shadow-[0px_4px_4px_0px_#BBBBBB]"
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
            <h3 className="font-normal text-black text-[16px] mb-0">
              Selected Columns
            </h3>
            <div className="text-[10px] text-black font-light mb-1.5 mt-[-6px]">
              Drag to Reorder
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {tempColumns.map((colKey, idx) => {
                const col = allColumns.find((c) => c.key === colKey);
                return (
                  <span
                    key={colKey}
                    className="flex w-fit gap-2 text-black border border-[#e3e3e3] font-normal text-[10px] items-center px-2 rounded-full cursor-move"
                    draggable
                    onDragStart={(e) => handleDragStart(e, idx)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, idx)}
                  >
                    <span className="cursor-move">{col?.label}</span>
                    <button
                      onClick={() => handleRemoveColumn(colKey)}
                      className="text-[#A7A7A7] text-[8px] hover:text-red-500"
                    >
                      ✕
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-2 mt-4 px-4 pb-2">
          <button
            className="px-4 py-1 text-sm font-medium text-black bg-white border border-[#e3e3e3] rounded-md hover:bg-gray-50 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
          <button
            className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            onClick={handleSubmit}
            disabled={tempColumns.length === 0}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default ColumnCustomizer;
