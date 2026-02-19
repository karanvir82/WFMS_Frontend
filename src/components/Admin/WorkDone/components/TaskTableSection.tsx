"use client";

import React from "react";
import { DataTable } from "@/components/Admin/ui/table";
import { CustomizeColumnsModal } from "@/components/common/CustomizeColumn";
import { cn } from "@/utils/classMerge";
import { Column } from "@/types/tables";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TasksTableSectionProps } from "../types/workdone.types";


const TasksTableSection: React.FC<TasksTableSectionProps> = ({
  data,
  columns,
  sortField,
  sortDirection,
  onSort,
  searchQuery,
  onSearchChange,
  pagination,
  isCustomizeOpen,
  setIsCustomizeOpen,
  allColumns,
  visibleColumns,
  setVisibleColumns,
  isLoading,
  
}) => {
  // EXPANDED ROW VIEW

  const renderExpandedRow = (task: any) => {
    if (!task.allSubTypes?.length) return null;

    return (
      <>
  
          {task.allSubTypes.map((sub: any) => (
            <tr
              key={sub.id}
              className="bg-white border-none hover:bg-gray-50"
            >
              {/* empty spacing */}
              <td colSpan={5} />

              {/* SubType Name */}
              <td className="py-1 px-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-700">{sub.name}</span>
                </div>
              </td>

              {/* Status */}
              <td className="py-1 px-3">
                <StatusBadge status={sub.status}className="text-xs" />
              </td>
              <td></td>
            </tr>
          ))}
      
      </>
    );
  };

  return (
    <>


      {/* Table */}

      <DataTable
        data={data}
        columns={columns}
        keyField="id"
        sortColumn={sortField as string}
        sortDirection={sortDirection}
        onSort={onSort}
        renderExpandedRow={renderExpandedRow}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onCustomizeColumns={() => setIsCustomizeOpen(true)}
        pagination={pagination}
        rowClassName={(row) => cn("whitespace-nowrap")}
        tableClassName="overflow-x-auto"
        isLoading={isLoading}
      />

      {/* Customize Modal */}

      <CustomizeColumnsModal
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        columns={allColumns.map((col) => ({
          key: col.accessorKey as string,

          label: col.header as string,
        }))}
        selectedColumns={visibleColumns}
        onSave={(cols) => {
          setVisibleColumns(cols as string[]);

          setIsCustomizeOpen(false);
        }}
        title="Customize Tasks Columns"
      />
    </>
  );
};

export default TasksTableSection;
