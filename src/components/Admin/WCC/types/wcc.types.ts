import { Column } from "@/types/tables";

export interface WccRecord {
  id: number;
  date: string;
  site_id: string;
  sign_completion_date: string;
  work_done: number;
  wcc_submit_date?: string;
  wcc_receive_date?: string;
  status: "Ready for Submission" | "Submit" | "Accepted" | "Reject" | "Reject with Amendment"|"Invoiced";
  grn_no?: string;
  rec_amount?: number;
  remarks?: string;
  invoice_no?: string;
};


export interface WccHeaderProps {
  onFilterChange: (filters: any) => void;
}

        export interface WccTableProps {
  tabs: { id: string; label: string }[];
  activeTab: string | number;
  onTabChange: (tabId: string | number) => void;
  data: WccRecord[];
  columns: Column<WccRecord>[];
  sortField: string | null;
  sortDirection: "asc" | "desc";
  onSort: (field: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  pagination: any;
  isCustomizeOpen: boolean;
  setIsCustomizeOpen: (isOpen: boolean) => void;
  allColumns: Column<WccRecord>[];
  visibleColumns: string[];
  setVisibleColumns: (columns: string[]) => void;
  selectedRows?: (string | number)[];
  handleRowSelect?: (id: string | number) => void;
  handleSelectAll?: (checked: boolean) => void;
  isRowSelectable?: (row: WccRecord) => boolean;
  onRowClick?: (row: WccRecord) => void;
}