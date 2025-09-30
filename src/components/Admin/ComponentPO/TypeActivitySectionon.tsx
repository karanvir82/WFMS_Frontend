"use client";
import React, { useState } from "react";

type TypeActivityProps = {
  selectedTypeActivities: Record<string, string[]>;
  selectedProject?: any;
  handleAddTypeActivity: () => void;
  router: any;
  onDeleteType: (type: string) => void; // 👈 callback to delete whole type
  onRemoveActivity: (type: string, activity: string) => void; // 👈 callback to remove single activity
};

const TypeActivity: React.FC<TypeActivityProps> = ({
  selectedTypeActivities,
  selectedProject,
  handleAddTypeActivity,
  router,
  onDeleteType,
  onRemoveActivity,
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
          className="bg-[#1763D0] hover:bg-[#1452a5] text-white text-xs px-3 py-1 rounded"
        >
          + New
        </button>
      </div>

      {/* Selected Type/Activity List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {Object.entries(selectedTypeActivities).map(([type, activities]) => {
          // activities may be either an array of strings (legacy) OR
          // the new shape where activities is an object like { typeId?, activities: [{id,name}] }
          // Normalize to an array of activity names for rendering and for onRemove callbacks.
          let activityNames: string[] = [];
          if (Array.isArray(activities)) {
            activityNames = activities.map((a: any) => String(a));
          } else if (activities && typeof activities === "object") {
            // If it's the new shape, it may be { typeId, activities: [{id, name}] }
            if (Array.isArray((activities as any).activities)) {
              activityNames = (activities as any).activities.map((a: any) =>
                String(a.name || a)
              );
            } else {
              // Fallback: try to treat object as map of names
              activityNames = Object.values(activities).map((v: any) =>
                String(v)
              );
            }
          }

          return (
            <div
              key={type}
              className="border border-[#e3e3e3] py-1 min-h-[100px]"
            >
              {/* Card Header */}
              <div className="flex justify-between items-center border-b border-[#e3e3e3] mb-1">
                <span className="font-medium text-sm ml-2 pb-1 text-[#0E3A7A]">
                  {type}
                </span>
                <div className="flex gap-1 mr-2">
                  {/* Toggle edit mode */}
                  <button
                    type="button"
                    onClick={() =>
                      setEditModeType(editModeType === type ? null : type)
                    }
                    className="text-[#0E3A7A] text-xs font-normal"
                  >
                    {editModeType === type ? "Done" : "Edit"}
                  </button>

                  <div className="border-l border-[#e3e3e3]" />

                  {/* Delete entire type card */}
                  <button
                    type="button"
                    onClick={() => onDeleteType(type)}
                    className="p-0 m-0"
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

              {/* Activities */}
              <div className="flex flex-wrap gap-1 mt-1 ml-2">
                {activityNames.map((act, i) => (
                  <span
                    key={i}
                    className="p-2 border border-[#e3e3e3] text-[10px] px-2 py-0.5 rounded-full flex items-center gap-2"
                  >
                    <span>{act}</span>
                    {/* Show cross only in edit mode */}
                    {editModeType === type && (
                      <button
                        type="button"
                        onClick={() => onRemoveActivity(type, act)}
                        className=" text-xs font-normal mt-1"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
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
