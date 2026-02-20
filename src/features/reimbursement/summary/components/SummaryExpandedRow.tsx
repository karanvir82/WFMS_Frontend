"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";

import type { SummaryExpandedRowProps } from "../types/summary.types";
import { getExpandedRowData } from "../utils/summary.helpers";

const SummaryExpandedRow: React.FC<SummaryExpandedRowProps> = ({ record }) => {
  const sites = record.sites ?? [];
  const expenses = record.sub_expenses ?? [];

  if (sites.length === 0 && expenses.length === 0) return null;

  const { rowCount } = getExpandedRowData(sites, expenses);

  return (
    <>
      <tr className="bg-white animate-in fade-in slide-in-from-top-1 duration-200">
        <td colSpan={3} />
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
          Site No.
        </th>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
          Expense Type
        </th>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
          Amount
        </th>
        <th className="py-2 px-2 text-sm font-semibold text-gray-500 text-left">
          Amount Per Site
        </th>
        <th />
        <th />
      </tr>

      {Array.from({ length: rowCount }).map((_, idx) => {
        const site = sites[idx] ?? "";
        const expense = expenses[idx];

        return (
          <tr
            key={`${record.id}-row-${idx}`}
            className="bg-gray-50/30 hover:bg-gray-50"
          >
            <td colSpan={3} />

            <td className="py-1 px-2 text-sm text-gray-500 font-medium">
              {site}
            </td>

            <td className="py-1 px-2 text-sm text-gray-700">
              {expense ? (
                <div className="flex items-center gap-2">
                  <div className="w-15">{expense.type}</div>
                  <div>
                    <ImageIcon size={14} className="text-blue-light-7" />
                  </div>
                </div>
              ) : (
                ""
              )}
            </td>

            <td className="py-1 px-2 text-sm text-gray-700 font-medium">
              {expense?.amount ?? ""}
            </td>

            <td className="py-1 px-2 text-sm text-gray-700 font-medium">
              {expense?.amount_per_site ?? ""}
            </td>

            <td />
          </tr>
        );
      })}
    </>
  );
};

export default SummaryExpandedRow;
