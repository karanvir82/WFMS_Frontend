import React from "react";
import { X } from "lucide-react";

interface ViewClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any; // Using dynamic data from API
  position?: { top: number; right: number }; 
}

export const ViewClaimModal: React.FC<ViewClaimModalProps> = ({ isOpen, onClose, data, position }) => {
  if (!isOpen || !data) return null;

  // Handle both nested employee object (API) and flattened structure (Table)
  const employeeName = data.employee?.employee_name || data.employee_name || "Employee";

  // Use API logs or fallback to empty array
  const logs = data.approval_logs || [];

  return (
    <>
      {/* 1. Invisible Backdrop */}
      <div 
        className="fixed inset-0 z-[99] bg-transparent" 
        onClick={onClose} 
      />

      {/* 2. The Modal */}
      <div 
        className="fixed z-[100] bg-white rounded-lg shadow-2xl border border-gray-100 w-[250px] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        style={{
           top: position ? position.top : '50%', 
           right: position ? position.right : '50%',
        }}
        onClick={(e) => e.stopPropagation()} 
      >
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">
           <X size={14} />
        </button>

        {/* Header Section */}
        <div className="p-4 pb-1 flex items-center border-b border-gray-50">
           <div>
              <div className="text-sm font-semibold text-gray-800">{employeeName}</div>
           </div>
        </div>

        {/* Timeline Section */}
        <div className="p-3 relative max-h-[300px] overflow-y-auto">
           {/* Vertical Line */}

           <div className="">
              {logs.length > 0 ? (
                logs.map((log: any, idx: number) => (
                  <div key={idx} className="flex relative">
                     {/* Dot */}
                     <div className="relative flex flex-col items-center mr-3">
              {/* Circle */}
              <div
                className={`w-4 h-4 rounded-full border-4 border-[#1763D0]
                  
                }`}
              />

              {/* Connector line (only if NOT last step) */}
              {idx < logs.length - 1 && (
                <div className="w-px h-9 border-l border-dashed border-[#1763d0]" />
              )}
            </div>
                     
                     {/* Content */}
                     <div>
                        <div className="text-xs font-medium text-gray-800">{log.status}</div>
                        {log.remarks && (
                           <div className="text-[10px] text-gray-500 italic mt-0.5 leading-tight">
                             "{log.remarks}"
                           </div>
                        )}
                     </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-gray-400 pl-8">No approval logs available.</div>
              )}
           </div>
        </div>
      </div>
    </>
  );
};