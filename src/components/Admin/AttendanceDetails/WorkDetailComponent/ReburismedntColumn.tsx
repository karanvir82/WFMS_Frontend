// data/reimbursementColumns.ts
import { ReimbursementRow, TravelLogData } from "@/types/Reburisment";
import { Column } from "@/types/WorkDetailTable";

import React from "react";
import { ChevronDown, ChevronUp, ImageIcon  } from "lucide-react";
import { ApprovalHistoryItem, HistoryPopover } from "./HistoryPopOver";

const isTravelExpense = (row: ReimbursementRow) =>
  row.expenseType?.toLowerCase() === "travel" ||
  row.expenseType?.toLowerCase() === "travelling";



// You'll need to pass travel data from parent component


export const buildReimbursementHistory = (
  row: ReimbursementRow
): ApprovalHistoryItem[] => {
  const history: ApprovalHistoryItem[] = [];



  if (row.pmApprovedAmount != null) {
    history.push({
      role: "Project Manager",
      status: "Approved",
      amount: row.pmApprovedAmount,
 
      date: row.pmApprovedAt,
    });
  }

  if (row.dhApprovedAmount != null) {
    history.push({
      role: "Delivery Head",
      status: "Approved",
      amount: row.dhApprovedAmount,
     
      date: row.dhApprovedAt,
    });
  }

  if (row.financeApprovedAmount != null) {
    history.push({
      role: "Finance",
      status: "Approved",
      amount: row.financeApprovedAmount,
    
      date: row.financeApprovedAt,
    });
  }

  return history;
};


export const reimbursementColumns = (
  isPM: boolean,
  isDH: boolean,
  expandedTravelRows?: Set<number>,
  onExpandTravel?: (rowIndex: number) => void
): Column<ReimbursementRow>[] => [
  {
    header: "Sr.No.",
    accessor: (row) => (
      <span className="text-black font-semibold">{row.srNo}</span>
    ),
  },
  {
    header: "Expense Type",
    accessor: (row, rowIndex) => {
      const isTravel =
        row.expenseType?.toLowerCase() === "travel" ||
        row.expenseType?.toLowerCase() === "travelling";
      
      if (isTravel && row.travelLogs?.length) {
        const isExpanded = expandedTravelRows?.has(rowIndex);
        return (
          <button
            onClick={() => onExpandTravel?.(rowIndex)}
            className="flex items-center gap-3 cursor-pointer text-blue-light-8 opacity-50 h-6 hover:opacity-75 transition-opacity"
          >
            {isExpanded ? (
              <ChevronUp size={16} className="shrink-0" />
            ) : (
              <ChevronDown size={16} className="shrink-0" />
            )}
            <span className="text-sm leading-none">Travel</span>
            <ImageIcon size={14} className="text-blue-light-8 shrink-0" />
          </button>
        );
      }

      return (
        <div
          className={`flex items-center justify-center ${
            row.expenseType?.toLowerCase() === "da"
              ? "gap-7"
              : row.expenseType?.toLowerCase() === "other"
              ? "gap-3.5"
              : "gap-3.5"
          } text-blue-light-8 opacity-50 h-6`}
        >
          <span className="text-sm leading-none ml-4 ">{row.expenseType}</span>
          <ImageIcon size={14} className="text-blue-light-8 shrink-0" />
        </div>
      );
    },
  },


  {
    header: "Amount",
    accessor: (row) => (
     <span className="text-blue-light-8 opacity-50">{row.amount || "-"}</span>
    ),
  },
  {
    header: "Remarks",
    accessor: (row) => (
     <span className="text-blue-light-8 opacity-50"> {row.remarks || "-"}</span>
    ),
  },
  // PM Approved Amount - Editable
 {
    header: "PM Approved Amount",
    accessor: "pmApprovedAmount",
    isEditable: true,
    editableType: "number",
       hideEmpty: isTravelExpense,
    canEdit: (row) =>
      !isTravelExpense(row) &&   isPM  &&row.pmApprovedAt===undefined && row.financeApprovedAmount == null,
     placeholder: "Enter Amount...",
  },
  {
    header: "PM Remarks",
    accessor: "pmRemarks",
    isEditable: true,
    editableType: "text",
       hideEmpty: isTravelExpense,
    canEdit: (row) =>
      !isTravelExpense(row) &&   isPM  &&row.pmApprovedAt===undefined && row.financeApprovedAmount == null,
    placeholder: "Enter Remarks...",
  },
  {
    header: "DH Approved Amount",
    accessor: "dhApprovedAmount",
    isEditable: true,
    editableType: "number",
      hideEmpty: isTravelExpense,
    canEdit: (row) =>
     !isTravelExpense(row) &&  isDH && row.pmApprovedAmount != null && row.financeApprovedAmount == null, placeholder: "Enter Amount...",
  },
  {
    header: "DH Remarks",
    accessor: "dhRemarks",
    isEditable: true,
    editableType: "text",
      hideEmpty: isTravelExpense,
    canEdit: (row) =>
    !isTravelExpense(row) &&   isDH && row.pmApprovedAmount != null && row.financeApprovedAmount == null,placeholder: "Enter Remarks...",
  },
 
{
  header: "Edit History",
  accessor: (row) =>
    isTravelExpense(row) ? null : (
      <HistoryPopover history={buildReimbursementHistory(row)} />
    ),
},


];