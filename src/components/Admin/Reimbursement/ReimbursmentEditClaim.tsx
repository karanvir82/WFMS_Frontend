import React, { useState, useEffect } from "react";
import { X, Image as ImageIcon } from "lucide-react";

interface EditClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any; 
}

export const EditClaimModal: React.FC<EditClaimModalProps> = ({ isOpen, onClose, data }) => {
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  // Reset tab when modal opens or data changes
  useEffect(() => {
    if (isOpen) setActiveTabIdx(0);
  }, [isOpen, data]);

  if (!isOpen || !data) return null;

  const sites = data.sites || [];
  const expenses = data.expenses || [];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl w-[600px] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header (Blue Background) */}
        <div className="bg-[#1763D0] px-6 py-4 flex justify-between items-center text-white">
          <h3 className="text-base font-semibold">Edit Claim</h3>
          <button onClick={onClose} className="hover:bg-blue-700/50 p-1 rounded transition-colors">
             <X size={20} />
          </button>
        </div>

        <div className="p-6">
          
          {/* Tabs (Site No. 1, Site No. 2...) */}
          <div className="flex gap-4 mb-6 border-b border-gray-200">
            {sites.length > 0 ? (
              sites.map((site: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveTabIdx(idx)}
                  className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${
                    activeTabIdx === idx
                      ? "border-[#1763D0] text-[#1763D0]"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {/* Using generic label per your image, or could use site.site_name */}
                  Site No. {idx + 1}
                </button>
              ))
            ) : (
               <button className="pb-2 px-1 text-sm font-medium border-b-2 border-[#1763D0] text-[#1763D0]">
                 General
               </button>
            )}
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-4 gap-4 mb-3 px-2">
             <div className="text-xs font-bold text-gray-700">Expense Type</div>
             <div className="text-xs font-bold text-gray-700">Amount</div>
             <div className="text-xs font-bold text-gray-700">Amount Per Site</div>
             <div className="text-xs font-bold text-gray-700">Approve Amount</div>
          </div>

          {/* Table Rows (Dynamic from API expenses) */}
          <div className="space-y-2 mb-8 max-h-[250px] overflow-y-auto">
             {expenses.map((expense: any, idx: number) => (
               <div key={idx} className="grid grid-cols-4 gap-4 items-center px-2 py-2 hover:bg-gray-50 rounded transition-colors">
                  
                  {/* Column 1: Type + Icon */}
                  <div className="flex items-center gap-2">
                     <span className="text-sm text-gray-700">{expense.expense_type}</span>
                     <ImageIcon size={16} className="text-[#1763D0] cursor-pointer" />
                  </div>

                  {/* Column 2: Claimed Amount */}
                  <div className="text-sm text-gray-700 font-medium">
                    {expense.claimed_amount}
                  </div>

                  {/* Column 3: Amount Per Site */}
                  <div className="text-sm text-gray-700 font-medium">
                    {expense.amount_per_site}
                  </div>

                  {/* Column 4: Editable Input */}
                  <div>
                     <input 
                       type="text" 
                       defaultValue={expense.claimed_amount} // Default to claimed amount
                       className="w-20 border-b border-gray-300 text-[#1763D0] text-sm font-medium focus:outline-none focus:border-[#1763D0] bg-transparent pb-0.5"
                     />
                  </div>
               </div>
             ))}
          </div>

          {/* Remarks Section */}
          <div className="mb-6 flex items-start gap-4">
             <label className="text-sm font-semibold text-gray-800 mt-1 min-w-[60px]">Remarks</label>
             <div className="w-full border border-gray-200 rounded-md p-2">
                <textarea 
                  placeholder="Enter your Remarks" 
                  defaultValue={data.remarks}
                  className="w-full text-sm text-gray-600 focus:outline-none h-16 resize-none placeholder:text-gray-300"
                ></textarea>
             </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-2">
             <button 
               onClick={onClose}
               className="px-6 py-2 border border-gray-300 rounded-[4px] text-xs font-bold text-gray-600 hover:bg-gray-50 uppercase tracking-wide transition-colors"
             >
               Cancel
             </button>
             <button 
               onClick={onClose}
               className="px-6 py-2 bg-[#1763D0] rounded-[4px] text-xs font-bold text-white hover:bg-blue-700 uppercase tracking-wide shadow-sm transition-colors"
             >
               Submit
             </button>
          </div>

        </div>
      </div>
    </div>
  );
};