import React from 'react';
import { DisbursementRecord } from '@/types/disbursement';

interface HistoryPopupProps {
  isOpen: boolean;
  onClose: () => void;
  data: DisbursementRecord | null;
  position: { top: number; left: number };
}

// Helper to format ISO date to readable format (e.g., "20 Jan, 05:48 PM")
const formatDateTime = (isoString: string) => {
  if (!isoString) return "-";
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  } catch (e) {
    return isoString;
  }
};

export const HistoryPopup: React.FC<HistoryPopupProps> = ({ isOpen, onClose, data, position }) => {
  if (!isOpen || !data) return null;

  return (
    <>
      <div className="fixed inset-0 z-[99] bg-transparent" onClick={onClose} />
      <div 
        className="fixed z-[100] bg-white rounded-lg shadow-xl border border-gray-200 w-72 p-4 animate-in fade-in zoom-in-95 duration-200"
        style={{ top: position.top, left: position.left }}
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="text-sm font-semibold text-gray-800 mb-3">Payment History</h4>
        
        {/* Timeline Line */}
        <div className="relative border-l border-gray-200 ml-1.5 pl-4 space-y-4">
          {data.payment_history?.map((item, idx) => (
             <div key={idx} className="relative">
                {/* Dot */}
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-white border-2 border-gray-300"></div>
                
                <div className="flex justify-between items-start mb-1">
                  {/* Using static 'Finance' or mapping disbursed_by if you have a lookup */}
                  <span className="text-xs font-semibold text-gray-700">
                    Finance
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {formatDateTime(item.disbursed_at)}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 mb-1">
                   <span className="text-xs text-gray-500">Added:</span>
                   <span className="text-[10px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                     Paid ₹ {item.amount_disbursed}
                   </span>
                </div>
                
                {/* Pending Amount */}
                <div className="text-xs text-gray-500">
                   Pending: <span className="text-gray-900 font-medium">₹ {item.pending_amount}</span>
                </div>

             </div>
          ))}

          {(!data.payment_history || data.payment_history.length === 0) && (
            <div className="text-xs text-gray-400 italic">No payment history found.</div>
          )}
        </div>
      </div>
    </>
  );
};