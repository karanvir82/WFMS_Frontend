// data/reimbursementColumns.ts
import { ReimbursementRow } from "@/types/Reburisment";
import { Column } from "@/types/WorkDetailTable";
import { ListIcon } from "../../svg/svg";
import React from "react";
import { ChevronDown } from "lucide-react";
import { ApprovalHistoryItem, HistoryPopover } from "./HistoryPopOver";



interface TravelDetailsHoverProps {
  children: React.ReactNode;
}

const dummyTravelData = [
  { from: "Point A", to: "Point B", amount: 50 },
  { from: "Point B", to: "Point C", amount: 100 },
  { from: "Point C", to: "Point D", amount: 50 },
];

export const TravelDetailsHover: React.FC<TravelDetailsHoverProps> = ({
  children,
}) => {
  return (
    <div className="relative group inline-block">
      {children}

      {/* Hover Card */}
      <div className="absolute left-0 top-full mt-2 w-60 bg-white shadow-lg rounded-md border border-gray-200 p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
       
        <div className="space-y-2 text-sm text-black opacity-50">
          {dummyTravelData.map((item, index) => (
            <div key={index} className="flex justify-between">
              <span>
                {item.from} ----- {item.to} -----₹{item.amount}
              </span>
              
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


export const buildReimbursementHistory = (
  row: ReimbursementRow
): ApprovalHistoryItem[] => {
  const history: ApprovalHistoryItem[] = [];

  history.push({
    role: "Field User",
    status: "Submitted",
    amount: row.amount,
  });

  if (row.pmApprovedAmount != null) {
    history.push({
      role: "Project Manager",
      status: "Approved",
      amount: row.pmApprovedAmount,
      remarks: row.pmRemarks,
      date: row.pmApprovedAt,
    });
  }

  if (row.dhApprovedAmount != null) {
    history.push({
      role: "Delivery Head",
      status: "Approved",
      amount: row.dhApprovedAmount,
      remarks: row.dhRemarks,
      date: row.dhApprovedAt,
    });
  }

  if (row.financeApprovedAmount != null) {
    history.push({
      role: "Finance",
      status: "Paid",
      amount: row.financeApprovedAmount,
      remarks: row.financeRemarks,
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
    if (row.expenseType === "Travelling") {
      return (
        <TravelDetailsHover>
          <div className="flex gap-1 items-center">
          <div className="cursor-pointer ">
            {row.expenseType}
          </div>
          
<ChevronDown size={16} />

          </div>
        </TravelDetailsHover>
      );
    }

    return <span>{row.expenseType}</span>;
  },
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
    canEdit: (row) =>
      isPM && row.pmApprovedAmount == null && row.financeApprovedAmount == null,
  },
  {
    header: "PM Remarks",
    accessor: "pmRemarks",
    isEditable: true,
    editableType: "text",
    canEdit: (row) =>
      isPM && row.pmApprovedAmount == null && row.financeApprovedAmount == null,
  },
  {
    header: "DH Approved Amount",
    accessor: "dhApprovedAmount",
    isEditable: true,
    editableType: "number",
    canEdit: (row) =>
      isDH && row.pmApprovedAmount != null && row.financeApprovedAmount == null
  },
  {
    header: "DH Remarks",
    accessor: "dhRemarks",
    isEditable: true,
    editableType: "text",
    canEdit: (row) =>
      isDH && row.pmApprovedAmount != null && row.financeApprovedAmount == null,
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