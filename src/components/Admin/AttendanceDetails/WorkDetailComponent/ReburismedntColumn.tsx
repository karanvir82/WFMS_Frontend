// data/reimbursementColumns.ts
import { ReimbursementRow, TravelLogData } from "@/types/Reburisment";
import { Column } from "@/types/WorkDetailTable";

import React from "react";
import { ChevronDown,ImageIcon  } from "lucide-react";
import { ApprovalHistoryItem, HistoryPopover } from "./HistoryPopOver";



// data/reimbursementColumns.ts
interface TravelDetailsHoverProps {
  travelData: TravelLogData[]; // Array of all travel logs for this claim
  claimId: number;
  children: React.ReactNode;
}

const TravelDetailsHover: React.FC<TravelDetailsHoverProps> = ({
  travelData,
  claimId,
  children,
}) => {
  return (
    <div className="relative group inline-block">
      {children}

      <div className="absolute left-0 top-full mt-2 w-64 bg-white shadow-lg rounded-md border border-gray-200 p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
   
   <div className="space-y-3 text-sm">
  {travelData.map((log, index) => (
    <div key={index} className="flex items-center text-black opacity-70">
      
      {/* From */}
      <span className="min-w-[40px] text-left">
        {log.from}
      </span>

      {/* Dashed connector */}  <div className="flex-1 min-w-6 mx-2 border-b border-dashed border-black opacity-70" />

      {/* To */}
      <span className="min-w-[40px] text-left ">
        {log.to}
      </span>
  {/* Dashed connector */}  <div className="flex-1 min-w-6 mx-2 border-b  border-dashed border-black opacity-70" />
      {/* Amount */}
      <span className="font-semibold text-black opacity-70 whitespace-nowrap">
        ₹{log.amount}
      </span>
    </div>
  ))}
</div>

      </div>
    </div>
  );
};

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
  isDH: boolean
): Column<ReimbursementRow>[] => [
  {
    header: "Sr.No.",
    accessor: (row) => (
      <span className="text-black font-semibold">{row.srNo}</span>
    ),
  },
  {
    header: "Expense Type",
    accessor: (row) => {
      const isTravel =
        row.expenseType?.toLowerCase() === "travel" ||
        row.expenseType?.toLowerCase() === "travelling";
      
    if (isTravel && row.travelLogs?.length) {

        return (
          <TravelDetailsHover
            travelData={row.travelLogs}
            claimId={row.claimId}
          >
            <div className="flex items-center gap-3 cursor-pointer text-blue-light-8 opacity-50 h-6">
              <ChevronDown size={16} className="shrink-0" />
              <span className="text-sm leading-none">Travel</span>
              <ImageIcon size={14} className="text-blue-light-8 shrink-0" />
            </div>
          </TravelDetailsHover>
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
          <span className="text-sm leading-none ml-8">{row.expenseType}</span>
          <ImageIcon size={14} className="text-blue-light-8 shrink-0" />
        </div>
      );
    },
  },


  {
    header: "Amount",
    accessor: (row) => (
     <span className="text-blue-light-8 opacity-50">{row.amount}</span>
    ),
  },
  {
    header: "Remarks",
    accessor: (row) => (
     <span className="text-blue-light-8 opacity-50">{row.remarks}</span>
    ),
  },
  // PM Approved Amount - Editable
 {
    header: "PM Approved Amount",
    accessor: "pmApprovedAmount",
    isEditable: true,
    editableType: "number",
    canEdit: (row) =>
      isPM  &&row.pmApprovedAt===undefined && row.financeApprovedAmount == null,
     placeholder: "Enter Amount...",
  },
  {
    header: "PM Remarks",
    accessor: "pmRemarks",
    isEditable: true,
    editableType: "text",
    canEdit: (row) =>
      isPM && row.pmApprovedAt===undefined && row.financeApprovedAmount == null,
    placeholder: "Enter Remarks...",
  },
  {
    header: "DH Approved Amount",
    accessor: "dhApprovedAmount",
    isEditable: true,
    editableType: "number",
    canEdit: (row) =>
      isDH && row.pmApprovedAmount != null && row.financeApprovedAmount == null, placeholder: "Enter Amount...",
  },
  {
    header: "DH Remarks",
    accessor: "dhRemarks",
    isEditable: true,
    editableType: "text",
    canEdit: (row) =>
      isDH && row.pmApprovedAmount != null && row.financeApprovedAmount == null,placeholder: "Enter Remarks...",
  },
 {
  header: "Edit History",
  accessor: (row) => (
    <HistoryPopover
      history={buildReimbursementHistory(row)}
    />
  ),
}

];