import React from "react";
import { EditableCell } from "../../AttendanceDetails/WorkDetailComponent/ReburismentTable/EditableInputField";
import { ReimbursementRow, TravelLogData } from "@/types/Reburisment";
import { ApprovalHistoryItem, HistoryPopover } from "./HistoryPopOver";

import styles from "./reimbursement.module.css";

interface Props {
  row: ReimbursementRow;
  rowIndex: number;
  onChange: (
    rowIndex: number,
    field: keyof ReimbursementRow,
    value: any,
  ) => void;
  isPM: boolean;
  isDH: boolean;
}
// For travel log approvals
export const buildTravelHistory = (
  log: TravelLogData,
): ApprovalHistoryItem[] => {
  const history: ApprovalHistoryItem[] = [];

  if (log.pmApprovedAmount != null) {
    history.push({
      role: "Project Manager",
      status: "Approved",
      amount: log.pmApprovedAmount,
      date: log.pmApprovedAt,
    });
  }

  if (log.dhApprovedAmount != null) {
    history.push({
      role: "Delivery Head",
      status: "Approved",
      amount: log.dhApprovedAmount,
      date: log.dhApprovedAt,
    });
  }

  if (log.financeApprovedAmount != null) {
    history.push({
      role: "Finance",
      status: "Approved",
      amount: log.financeApprovedAmount,
      date: log.financeApprovedAt,
    });
  }

  return history;
};

export const canPMEdit = (item: {
  pmApprovedAt?: string | null;
  financeApprovedAmount?: number | null;
}) => item.pmApprovedAt == null && item.financeApprovedAmount == null;

export const canDHEdit = (item: {
  pmApprovedAmount?: number | null;
  financeApprovedAmount?: number | null;
}) => item.pmApprovedAmount != null && item.financeApprovedAmount == null;

export const TravelExpandedView: React.FC<Props> = ({
  row,
  rowIndex,
  onChange,
  isPM,
  isDH,
}) => {
  const travelLogs = row.travelLogs ?? [];
  if (!travelLogs.length) return null;

  return (
    <table className={styles.reimbursementTable}>
      <thead>
        <tr className="bg-white text-center text-sm border-b border-gray-14 opacity-60 text-black">
          <th className="  py-2 px-2">From</th>
          <th className="py-2  px-2">To</th>
          <th className="py-2  px-2"></th>
          <th className="py-2 px-2"></th>
          <th className="py-2 px-2"></th>
          <th className="py-2 px-2"></th>
          <th className="py-2 px-2"></th>
          <th className="py-2 px-2"></th>
          <th className="py-2 px-2"></th>
        </tr>
      </thead>

      <tbody>
        {travelLogs.map((log, index) => (
          <tr
            key={index}
            className=" border-b border-gray-14 text-center py-2 px-2 text-sm"
          >
            <td className=" text-blue-light-8 opacity-50 py-2 px-2">
              {log.from ?? "-"}
            </td>
            <td className=" text-blue-light-8 opacity-50 py-2 px-2">
              {log.to ?? "-"}
            </td>
            <td className=" text-blue-light-8 opacity-50 py-2 px-2">
              {log.amount ?? "-"}
            </td>
            <td className=" text-blue-light-8 opacity-50 py-2 px-2">
              {" "}
              {row.remarks ?? "-"}
            </td>
            <td>
              {
                // If pmApprovedAmount is empty and we have a log.amount, initialize it
                isPM && canPMEdit(log) && (log.pmApprovedAmount === null || log.pmApprovedAmount === undefined ) ? (
                  // persist initial value and render with that value
                  (() => {
                    const defaultVal = log.amount;
                    if (defaultVal != null) {
                      onChange(
                        rowIndex,
                        "travelLogs",
                        row.travelLogs!.map((l, i) =>
                          i === index ? { ...l, pmApprovedAmount: defaultVal } : l,
                        ),
                      );
                      return (
                        <EditableCell
                          editable
                          type="number"
                          value={defaultVal}
                          placeholder="Enter Amount..."
                          onChange={(val) =>
                            onChange(
                              rowIndex,
                              "travelLogs",
                              row.travelLogs!.map((l, i) =>
                                i === index ? { ...l, pmApprovedAmount: val } : l,
                              ),
                            )
                          }
                        />
                      );
                    }

                    return (
                      <EditableCell
                        editable
                        type="number"
                        value={log.pmApprovedAmount}
                        placeholder="Enter Amount..."
                        onChange={(val) =>
                          onChange(
                            rowIndex,
                            "travelLogs",
                            row.travelLogs!.map((l, i) =>
                              i === index ? { ...l, pmApprovedAmount: val } : l,
                            ),
                          )
                        }
                      />
                    );
                  })()
                ) : (
                  <EditableCell
                    editable={isPM && canPMEdit(log)}
                    type="number"
                    value={log.pmApprovedAmount}
                    placeholder="Enter Amount..."
                    onChange={(val) =>
                      onChange(
                        rowIndex,
                        "travelLogs",
                        row.travelLogs!.map((l, i) =>
                          i === index ? { ...l, pmApprovedAmount: val } : l,
                        ),
                      )
                    }
                  />
                )
              }
            </td>
            <td>
              <EditableCell
                editable={isPM && canPMEdit(log)}
                type="text"
                value={log.pmRemarks}
                placeholder="Enter Remarks..."
                onChange={(val) =>
                  onChange(
                    rowIndex,
                    "travelLogs",
                    row.travelLogs!.map((l, i) =>
                      i === index ? { ...l, pmRemarks: val } : l,
                    ),
                  )
                }
              />
            </td>
            <td>
              {
                // If dhApprovedAmount is empty and we have a log.amount, initialize it
                isDH && canDHEdit(log) && (log.dhApprovedAmount === null || log.dhApprovedAmount === undefined ) ? (
                  (() => {
                    const defaultVal = log.amount;
                    if (defaultVal != null) {
                      onChange(
                        rowIndex,
                        "travelLogs",
                        row.travelLogs!.map((l, i) =>
                          i === index ? { ...l, dhApprovedAmount: defaultVal } : l,
                        ),
                      );
                      return (
                        <EditableCell
                          editable
                          type="number"
                          value={defaultVal}
                          placeholder="Enter Amount..."
                          onChange={(val) =>
                            onChange(
                              rowIndex,
                              "travelLogs",
                              row.travelLogs!.map((l, i) =>
                                i === index ? { ...l, dhApprovedAmount: val } : l,
                              ),
                            )
                          }
                        />
                      );
                    }

                    return (
                      <EditableCell
                        editable
                        type="number"
                        value={log.dhApprovedAmount}
                        placeholder="Enter Amount..."
                        onChange={(val) =>
                          onChange(
                            rowIndex,
                            "travelLogs",
                            row.travelLogs!.map((l, i) =>
                              i === index ? { ...l, dhApprovedAmount: val } : l,
                            ),
                          )
                        }
                      />
                    );
                  })()
                ) : (
                  <EditableCell
                    editable={isDH && canDHEdit(log)}
                    type="number"
                    value={log.dhApprovedAmount}
                    placeholder="Enter Amount..."
                    onChange={(val) =>
                      onChange(
                        rowIndex,
                        "travelLogs",
                        row.travelLogs!.map((l, i) =>
                          i === index ? { ...l, dhApprovedAmount: val } : l,
                        ),
                      )
                    }
                  />
                )
              }
            </td>
            <td>
              <EditableCell
                editable={isDH && canDHEdit(log)}
                type="text"
                value={log.dhRemarks}
                placeholder="Enter Remarks..."
                onChange={(val) =>
                  onChange(
                    rowIndex,
                    "travelLogs",
                    row.travelLogs!.map((l, i) =>
                      i === index ? { ...l, dhRemarks: val } : l,
                    ),
                  )
                }
              />
            </td>
            <td>
              <HistoryPopover history={buildTravelHistory(log)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
