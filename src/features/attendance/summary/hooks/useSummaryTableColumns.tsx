import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";

import type {
  AttendanceSummaryRecord,
  SummarySortField,
} from "@/features/attendance/summary/types/summary.types";

export interface SummaryTableColumn {
  key: SummarySortField;
  label: string;
  render?: (record: AttendanceSummaryRecord) => ReactNode;
}

export const useSummaryTableColumns = (searchQuery: string) => {
  const highlightMatch = useCallback(
    (text: string) => {
      if (!searchQuery) return text;
      const regex = new RegExp(`(${searchQuery})`, "gi");
      return text.split(regex).map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-200 text-black">
            {part}
          </mark>
        ) : (
          part
        )
      );
    },
    [searchQuery]
  );

  const columns = useMemo<SummaryTableColumn[]>(
    () => [
      {
        key: "id",
        label: "Sr.No",
        render: (r) => highlightMatch(r.id.toString()),
      },
      {
        key: "circle",
        label: "Circle",
        render: (r) => highlightMatch(r.circle),
      },
      {
        key: "manager",
        label: "Reported Manager",
        render: (r) => highlightMatch(r.manager),
      },
      {
        key: "employee",
        label: "Employee Name",
        render: (r) => {
          const employeeText = r.employee;
          const match = employeeText.match(/(.*?)(\(.*\))/);

          if (match) {
            return (
              <>
                {highlightMatch(match[1])}
                <span className="text-[#1763d0] font-medium">
                  {highlightMatch(match[2])}
                </span>
              </>
            );
          }
          return highlightMatch(employeeText);
        },
      },
      {
        key: "absent",
        label: "Absent NA",
        render: (r) => (
          <span className="text-[#DF2100] font-medium">
            {highlightMatch(r.absent)}
          </span>
        ),
      },
    ],
    [highlightMatch]
  );

  const columnByKey = useMemo(
    () =>
      new Map<SummarySortField, SummaryTableColumn>(
        columns.map((column) => [column.key, column])
      ),
    [columns]
  );

  return { columns, columnByKey };
};
