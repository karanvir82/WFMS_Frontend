"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";

import { Button } from "@/components/Admin/ui/button";
import type { ReimbursementExpandedRowProps } from "../types/reimbursement.types";
import { getExpandedRowData } from "../utils/reimbursement.helpers";

const ReimbursementExpandedRow: React.FC<ReimbursementExpandedRowProps> = ({
  record,
  editableStatuses,
  isFinance,
  isApproving,
  approvalInputRefs,
  onSubmitApproval,
}) => {
  if (!record.sub_expenses || record.sub_expenses.length === 0) return null;

  const isEditableStatus = editableStatuses.includes(record.status);
  const { siteList, expenses, loopArray } = getExpandedRowData(record);

  return (
    <>
      <tr className="bg-white animate-in fade-in slide-in-from-top-1 duration-200">
        <td colSpan={3} className="p-0"></td>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
          Site No.
        </th>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
          Expense Type
        </th>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
          Amount
        </th>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
          Amount Per Site
        </th>

        {isFinance && (
          <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left align-top">
            Approve Amount
          </th>
        )}
        {isFinance && <th className="py-2 px-2"></th>}
      </tr>
      {loopArray.map((_, idx) => {
        const siteForThisRow = siteList[idx] ? siteList[idx].trim() : "";
        const sub = expenses[idx];

        return (
          <tr
            key={`${record.id}-sub-${idx}`}
            className="bg-gray-50/30 hover:bg-gray-50 border-none"
          >
            <td colSpan={3} className="p-0"></td>
            <td className="py-1 px-2 text-sm text-gray-500 font-medium align-top">
              {siteForThisRow}
            </td>
            <td className="py-1 px-2 text-sm text-gray-700 align-top">
              {sub && (
                <div className="flex items-center gap-2">
                  <div className="w-15">{sub.type}</div>
                  <div>
                    <ImageIcon size={14} className="text-blue-light-7" />
                  </div>
                </div>
              )}
            </td>
            <td className="py-1 px-2 text-sm text-gray-700 font-medium align-top">
              {sub ? sub.amount : ""}
            </td>
            <td className="py-1 px-2 text-sm text-gray-700 font-medium align-top">
              {sub ? sub.amount_per_site : ""}
            </td>
            {isFinance && (
              <td className="py-1 px-2 align-top">
                {sub && isEditableStatus && !sub.approved_amount ? (
                  <input
                    type="number"
                    defaultValue={sub.approved_amount}
                    ref={(el) => {
                      approvalInputRefs.current[`${record.id}_${sub.expense_id}`] = el;
                    }}
                    className="w-20 border-b border-gray-300 text-blue-600 font-medium text-sm focus:outline-none focus:border-blue-600 bg-transparent pb-0.5"
                  />
                ) : sub ? (
                  <span className="text-gray-700 font-medium text-sm">
                    {sub.approved_amount ?? "-"}
                  </span>
                ) : null}
              </td>
            )}
            {isFinance && (
              <td className="py-1 px-2 align-top">
                {idx === 0 && isEditableStatus && sub && (
                  <Button
                    variant="secondary"
                    onClick={() => onSubmitApproval(record)}
                    disabled={
                      isApproving ||
                      (record.sub_expenses?.some(
                        (expense) => expense.approved_amount
                      ) ?? false)
                    }
                    className="disabled:opacity-50 text-xs font-bold px-3 py-1 rounded shadow-sm transition-colors"
                  >
                    {isApproving ? "..." : "SUBMIT"}
                  </Button>
                )}
              </td>
            )}
          </tr>
        );
      })}
    </>
  );
};

export default ReimbursementExpandedRow;
