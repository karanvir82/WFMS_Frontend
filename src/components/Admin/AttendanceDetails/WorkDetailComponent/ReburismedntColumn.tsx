// data/reimbursementColumns.ts
import { ReimbursementRow } from "@/types/Reburisment";
import { Column } from "@/types/WorkDetailTable";
import { ListIcon } from "../../svg/svg";

export const reimbursementColumns: Column<ReimbursementRow>[] = [
  {
    header: "Sr.No.",
    accessor: (row) => (
      <span className="text-black font-semibold">{row.srNo}</span>
    ),
  },
  {
    header: "Expense Type",
    accessor: (row) => (
      <span className="">{row.expenseType}</span>
    ),
  },
  {
    header: "Amount",
    accessor: (row) => (
      <span className="">{row.amount}</span>
    ),
  },
  {
    header: "Remarks",
    accessor: (row) => (
      <span className="">{row.remarks}</span>
    ),
  },
  // PM Approved Amount - Editable
  {
    header: "PM Approved Amount",
    accessor: "pmApprovedAmount",
    isEditable: true,
    editableType: "number",
   
  },
  // PM Remarks - Editable
  {
    header: "PM Remarks",
    accessor: "pmRemarks",
    isEditable: true,
     editableType: "text",
    
  },
  // DH Approved Amount - Editable
  {
    header: "DH Approved Amount",
    accessor: "dhApprovedAmount",
    isEditable: true,
    editableType: "number",
   
  },
  // DH Remarks - Editable
  {
    header: "DH Remarks",
    accessor: "dhRemarks",
    isEditable: true,
    editableType: "text",
   
  },
  {
    header: "Edit History",
    accessor: () => (
      <button  className="p-1 text-blue-light-6 hover:bg-blue-50 rounded-full transition-colors">   <ListIcon /></button>
    ),
    width: "100px",
  },
];