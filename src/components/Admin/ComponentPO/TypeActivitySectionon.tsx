"use client";
import React, { useState } from "react";
interface TypeActivityData {
  typeId: number;
  typeName: string;
  activities: {
    id: number;
    name: string;
    amount: number;
  }[];
  totalAmount: number;
}
type TypeActivityProps = {
  selectedTypeActivities: Record<string, TypeActivityData>;
  selectedProject?: any;
  handleAddTypeActivity: () => void;
  router: any;
  onDeleteType: (type: string) => void;
  onRemoveActivity: (type: string, activity: string) => void;
  isEditMode?: boolean; // Add this
};

const TypeActivity: React.FC<TypeActivityProps> = ({
  selectedTypeActivities,
  selectedProject,
  handleAddTypeActivity,
  router,
  onDeleteType,
  onRemoveActivity,
  isEditMode = false, // Add this with default
}) => {
  // Track which type is in "edit mode"
  const [editModeType, setEditModeType] = useState<string | null>(null);

  return (
    <div className="w-full py-2 border-t font-normal text-black border-[#e3e3e3] dark:border-[#e5e5e5] dark:bg-gray-700 dark:text-gray-100 text-xs">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-medium text-sm">Type/Activity</h3>
        <button
          type="button"
          onClick={handleAddTypeActivity}
          className="px-2 py-0.5 gap-1 bg-[#1763D0]  border border-[#1763D0] text-white font-medium rounded-[3px] flex items-center text-xs"
        >
          <span>New</span>
          <span className="bg-[#1763D0] text-[12px] text-white w-2.5 h-2.5 flex items-center justify-center rounded">
            +
          </span>
        </button>
      </div>

      {/* Selected Type/Activity List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {Object.entries(selectedTypeActivities).map(([type, typeData]) => {
          // Normalize structure
          const activities =
            Array.isArray((typeData as any).activities) &&
            (typeData as any).activities.length > 0
              ? (typeData as any).activities
              : [];

          const totalAmount = (typeData as any).totalAmount || 0;

          return (
            <div
              key={type}
              className="border border-[#e3e3e3] rounded-lg shadow-sm py-2  min-h-[120px] bg-white"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-1  mx-2">
                <span className="font-semibold text-sm text-[#0E3A7A]">
                  {type}
                </span>
                <div className="flex gap-2 items-center">
                  {/* Edit toggle */}
                  <button
                    type="button"
                    onClick={() =>
                      setEditModeType(editModeType === type ? null : type)
                    }
                    className="text-[#0E3A7A] text-xs font-medium"
                  >
                    {editModeType === type ? "Done" : "Edit"}
                  </button>

                  {/* Divider */}
                  <div className="border-l h-4 border-[#e3e3e3]" />

                  {/* Delete type */}
                  <button
                    type="button"
                    onClick={() => onDeleteType(type)}
                    className="p-0"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-4 h-4 text-red-500 cursor-pointer"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 7h12m-9 4v6m6-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m4 0v13a2 2 0 01-2 2H7a2 2 0 01-2-2V7h14z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="border-b border-[#e3e3e3] h-[1px] mt-[2px]"></div>

              {/* Activities */}
              <div className=" min-h-[60px]">
                {activities.length === 0 ? (
                  <div className="text-[13px] text-gray-400 font-light mt-1 mx-2">
                    No activities added yet
                  </div>
                ) : (
                  <div className="space-y-1">
                    {activities.map((act: any, index: number) => (
                      <div
                        key={index}
                        className=" mx-2 flex justify-between items-center text-[12px] text-black mt-1 "
                      >
                        {/* Activity Name */}
                        <span>{act.name}</span>

                        {/* Amount + optional cross */}
                        <div className="flex items-center gap-2 mx-2">
                          <span className="text-gray-700 font-medium">
                            ₹ {act.amount?.toLocaleString() || 0}
                          </span>

                          {/* Remove only in edit mode */}
                          {editModeType === type && (
                            <button
                              type="button"
                              onClick={() => onRemoveActivity(type, act.name)}
                              className="text-xs text-black"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="border-t border-[#e3e3e3] mt-2 pt-1 text-right pr-2">
                <span className="text-xs font-semibold text-[#0E3A7A]">
                  Total: ₹{totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Predefined project types */}
      {selectedProject?.type?.map((type: any, index: number) => (
        <div key={index} className="mb-1">
          <div className="font-medium">{type.name}:</div>
          <div className="ml-1 text-black dark:text-gray-400">
            {type.activity?.map((act: any) => act.name).join(", ") ||
              "No activities"}
          </div>
        </div>
      ))}

      {/* Footer */}
      {/* <div className="fixed bottom-0 right-0 left-[180px] bg-[#f3f3f3] flex justify-end gap-3 border-t border-gray-200 dark:border-gray-600 dark:bg-gray-800 px-4 py-2">
        <button
          type="submit"
          className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1458B8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Submit
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
        >
          Cancel
        </button>
      </div> */}
    </div>
  );
};

export default TypeActivity;
