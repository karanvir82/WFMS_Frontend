import React, { useState } from "react";
import { X, Image as ImageIcon } from "lucide-react";

interface EditClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any; // Replace with your Record type
}

export const EditClaimModal: React.FC<EditClaimModalProps> = ({ isOpen, onClose, data }) => {
  const [activeTab, setActiveTab] = useState("Site No. 1");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl w-[600px] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-[#1763D0] px-4 py-3 flex justify-between items-center text-white">
          <h3 className="text-sm font-semibold">Edit Claim</h3>
          <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded">
             <X size={16} />
          </button>
        </div>

        <div className="p-4">
          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b border-gray-200">
            {["Site No. 1", "Site No. 2", "Site No. 3"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === tab
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-4 gap-4 mb-2 px-2">
             <div className="text-xs font-semibold text-gray-600">Expense Type</div>
             <div className="text-xs font-semibold text-gray-600">Amount</div>
             <div className="text-xs font-semibold text-gray-600">Amount Per Site</div>
             <div className="text-xs font-semibold text-gray-600">Approve Amount</div>
          </div>

          {/* Table Rows (Mock Data logic based on active tab) */}
          <div className="space-y-3 mb-6">
             {["Traveling", "Food", "Hotel"].map((type, idx) => (
               <div key={type} className="grid grid-cols-4 gap-4 items-center px-2 py-1 hover:bg-gray-50 rounded">
                  <div className="flex items-center gap-2 text-xs text-gray-700">
                     <span>{type}</span>
                     <ImageIcon size={14} className="text-blue-500 cursor-pointer" />
                  </div>
                  <div className="text-xs text-gray-700 font-medium">150</div>
                  <div className="text-xs text-gray-700 font-medium">50</div>
                  <div>
                     <input 
                       type="text" 
                       defaultValue={idx === 2 ? 100 : 50} 
                       className="w-full border-b border-gray-300 text-blue-600 text-xs font-medium focus:outline-none focus:border-blue-600 py-0.5"
                     />
                  </div>
               </div>
             ))}
          </div>

          {/* Remarks */}
          <div className="mb-6">
             <label className="text-xs font-semibold text-gray-700 mb-1 block">Remarks</label>
             <textarea 
               placeholder="Enter your Remarks" 
               className="w-full border border-gray-200 rounded p-2 text-xs focus:outline-none focus:border-blue-500 h-20 resize-none"
             ></textarea>
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3">
             <button 
               onClick={onClose}
               className="px-4 py-1.5 border border-gray-300 rounded text-xs font-medium text-gray-600 hover:bg-gray-50 uppercase"
             >
               Cancel
             </button>
             <button 
               onClick={onClose}
               className="px-4 py-1.5 bg-[#1763D0] rounded text-xs font-medium text-white hover:bg-blue-700 uppercase"
             >
               Submit
             </button>
          </div>

        </div>
      </div>
    </div>
  );
};