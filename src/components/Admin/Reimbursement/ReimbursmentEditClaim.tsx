import React, { useState, useEffect } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import { useApproveClaim } from "@/hooks/useReimbursementList"; // Ensure this path is correct

interface EditClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

export const EditClaimModal: React.FC<EditClaimModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  // --- API HOOK ---
  const { mutate: approveClaim, isPending } = useApproveClaim();

  // --- LOCAL STATE ---
  // Store amounts by expense_id. Using string to allow empty input while typing.
  const [approvedAmounts, setApprovedAmounts] = useState<Record<number, string>>({});
  const [remarks, setRemarks] = useState("");

  // --- INITIALIZATION ---
  useEffect(() => {
    if (isOpen && data && data.expenses) {
      const initialAmounts: Record<number, string> = {};
      
      data.expenses.forEach((exp: any) => {
        // Default to claimed_amount. If you have a separate approved_amount field, use that instead.
        initialAmounts[exp.expense_id] = (exp.final_approved_amount || 0).toString();
      });

      setApprovedAmounts(initialAmounts);
      setRemarks(data.remarks || "");
    }
  }, [isOpen, data]);

  // If no data is provided, return null or handle gracefully
  if (!isOpen || !data) return null;

  const sites = data.sites || [];
  const expenses = data.expenses || [];

  // --- HANDLERS ---
  const handleAmountChange = (expenseId: number, value: string) => {
    // Basic validation to allow only numbers and decimals
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setApprovedAmounts((prev) => ({
        ...prev,
        [expenseId]: value,
      }));
    }
  };

  const handleSubmit = () => {
    const payload = {
      claim_id: data.id,
      expenses: expenses.map((exp: any) => ({
        expense_id: exp.expense_id,
        // Convert string state back to number, default to 0 if empty
        amount: parseFloat(approvedAmounts[exp.expense_id] || "0"),
        remarks: remarks, // Applying the global remark to individual items as per payload structure
      })),
    };

    approveClaim(payload, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl w-[550px] overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        
        {/* Header (Blue Background) */}
        <div className="bg-[#1763D0] px-6 py-2 flex justify-between items-center text-white shrink-0">
          <h3 className="text-lg font-medium">Edit Claim</h3>
          <button
            onClick={onClose}
            className="hover:bg-blue-700/50 p-1 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 pb-2 overflow-y-auto max-h-[70vh]">
          
          {/* Sites Display (Static Tags, Non-clickable) */}
          <div className="flex gap-3 mb-2 flex-wrap">
            {sites.length > 0 ? (
              sites.map((site: any, idx: number) => (
                <div
                  key={idx}
                  className="px-3 py-1.5 border border-gray-200 rounded-[4px] text-gray-600 text-sm font-medium bg-white"
                >
                  Site No. {idx + 1}
                </div>
              ))
            ) : (
              <div className="px-3 py-1.5 border border-gray-200 rounded-[4px] text-gray-600 text-sm font-medium">
                General
              </div>
            )}
          </div>

          {/* Table Header */}
          <div className="border border-gray-200 mb-4 p-2 rounded-sm">
            <div className="grid grid-cols-12 gap-4 mb-4 px-2 border-b border-gray-100 pb-2">
              <div className="col-span-3 text-sm font-bold text-gray-600">
                Expense Type
              </div>
              <div className="col-span-2 text-sm font-bold text-gray-600">
                Amount
              </div>
              <div className="col-span-3 text-sm font-bold text-gray-600">
                Amount Per Site
              </div>
              <div className="col-span-4 text-sm font-bold text-gray-600">
                Approve Amount
              </div>
            </div>

            {/* Table Rows */}
            <div className="space-y-4">
              {expenses.map((expense: any, idx: number) => (
                <div
                  key={expense.expense_id || idx} // Prefer ID if available
                  className="grid grid-cols-12 gap-4 items-center px-2"
                >
                  {/* Column 1: Type + Icon */}
                  <div className="col-span-3 flex items-center justify-between pr-4">
                    <span className="text-base text-gray-600 truncate" title={expense.expense_type}>
                      {expense.expense_type}
                    </span>
                    <ImageIcon size={16} className="text-[#1763D0] shrink-0" />
                  </div>

                  {/* Column 2: Claimed Amount */}
                  <div className="col-span-2 text-base text-gray-600 font-normal">
                    {expense.claimed_amount}
                  </div>

                  {/* Column 3: Amount Per Site */}
                  <div className="col-span-3 text-base text-gray-600 font-normal">
                    {expense.amount_per_site}
                  </div>

                  {/* Column 4: Editable Input */}
                  <div className="col-span-4">
                    <input
                      type="text"
                      value={approvedAmounts[expense.expense_id] ?? ""}
                      onChange={(e) => handleAmountChange(expense.expense_id, e.target.value)}
                      className="w-24 border-b border-[#1763D0] text-gray-800 font-medium text-base focus:outline-none focus:border-blue-800 bg-transparent pb-0.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Remarks Section */}
          <div className="mb-2 flex items-start gap-4">
            <label className="text-base font-medium text-black mt-2 min-w-[60px]">
              Remarks
            </label>
            <div className="w-full border border-gray-200 rounded-[4px] p-2">
              <textarea
                placeholder="Enter your Remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full text-sm text-gray-600 focus:outline-none h-10 resize-none placeholder:text-gray-300"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Footer (Gray Background) */}
        <div className="bg-gray-100 px-6 py-2 flex justify-end gap-3 shrink-0 mt-auto border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-5 py-2 border border-gray-300 rounded-[4px] text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 uppercase tracking-wide transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="px-5 py-2 bg-[#1763D0] rounded-[4px] text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide shadow-sm transition-colors"
          >
            {isPending ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};