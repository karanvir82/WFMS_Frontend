// context/AttendanceContext.tsx
"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";

type SortDirection = "asc" | "desc";

export interface AttendancePageState {
  currentPage: number;
  pageSize: number;
  selectedYear: number;
  selectedMonth: number;
  selectedColumns: string[];
  sortField: string;
  sortDirection: SortDirection;
  searchQuery: string;
  selectedStatuses: Record<number, number>;
  remarks: Record<number, string>;
  selectedRowId: number | null;
}

interface AttendanceContextType extends AttendancePageState {
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSelectedYear: (year: number) => void;
  setSelectedMonth: (month: number) => void;
  setSelectedColumns: (columns: string[]) => void;
  setSortField: (field: string) => void;
  setSortDirection: (direction: SortDirection) => void;
  setSearchQuery: (query: string) => void;
  setSelectedStatuses: (statuses: Record<number, number>) => void;
  setRemarks: (remarks: Record<number, string>) => void;
  clearAttendanceState: () => void;
  setSelectedRowId: (id: number | null) => void;
}

const defaultAttendanceState: AttendancePageState = {
  currentPage: 1,
  pageSize: 10,
  selectedYear: new Date().getFullYear(),
  selectedMonth: new Date().getMonth(),
  selectedColumns: [
    "date",
    "employee_name",
    "clock_in",
    "clock_out",
    "working_hours",
    "approval",
    "status",
  ],
  sortField: "date",
  sortDirection: "desc",
  searchQuery: "",
  selectedStatuses: {},
  remarks: {},
  selectedRowId: null,
};

const AttendanceContext = createContext<AttendanceContextType | undefined>(
  undefined
);

export const useAttendanceContext = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error(
      "useAttendanceContext must be used within AttendanceProvider"
    );
  }
  return context;
};

export const AttendanceProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AttendancePageState>(
    defaultAttendanceState
  );

  const updateState = useCallback(
    (fn: (prev: AttendancePageState) => AttendancePageState) => {
      setState((prev) => fn(prev));
    },
    []
  );

  const setCurrentPage = useCallback(
    (page: number) => updateState((prev) => ({ ...prev, currentPage: page })),
    [updateState]
  );

  const setPageSize = useCallback(
    (size: number) =>
      updateState((prev) => ({ ...prev, pageSize: size, currentPage: 1 })),
    [updateState]
  );
  const setSelectedRowId = useCallback(
    (id: number | null) =>
      updateState((prev) => ({ ...prev, selectedRowId: id })),
    [updateState]
  );
  const setSelectedYear = useCallback(
    (year: number) =>
      updateState((prev) => ({
        ...prev,
        selectedYear: year,
        currentPage: 1,
        pageSize: 10,
        // selectedRowId: null, // Do not clear selection
      })),
    [updateState]
  );

  const setSelectedMonth = useCallback(
    (month: number) =>
      updateState((prev) => ({
        ...prev,
        selectedMonth: month,
        currentPage: 1,
        pageSize: 10,
        // selectedRowId: null, // Do not clear selection
      })),
    [updateState]
  );

  const setSelectedColumns = useCallback(
    (columns: string[]) =>
      updateState((prev) => ({ ...prev, selectedColumns: columns })),
    [updateState]
  );

  const setSortField = useCallback(
    (field: string) => updateState((prev) => ({ ...prev, sortField: field })),
    [updateState]
  );

  const setSortDirection = useCallback(
    (direction: SortDirection) =>
      updateState((prev) => ({ ...prev, sortDirection: direction })),
    [updateState]
  );

  const setSearchQuery = useCallback(
    (query: string) =>
      updateState((prev) => ({ ...prev, searchQuery: query, currentPage: 1 })),
    [updateState]
  );

  const setSelectedStatuses = useCallback(
    (statuses: Record<number, number>) =>
      updateState((prev) => ({ ...prev, selectedStatuses: statuses })),
    [updateState]
  );

  const setRemarks = useCallback(
    (remarks: Record<number, string>) =>
      updateState((prev) => ({ ...prev, remarks })),
    [updateState]
  );

  const clearAttendanceState = useCallback(() => {
    setState({
      ...defaultAttendanceState,
      // Ensure it's cleared
    });
  }, []);

  return (
    <AttendanceContext.Provider
      value={{
        ...state,
        setCurrentPage,
        setSelectedRowId,
        setPageSize,
        setSelectedYear,
        setSelectedMonth,
        setSelectedColumns,
        setSortField,
        setSortDirection,
        setSearchQuery,
        setSelectedStatuses,
        setRemarks,
        clearAttendanceState,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};
