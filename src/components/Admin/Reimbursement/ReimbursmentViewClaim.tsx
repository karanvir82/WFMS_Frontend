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
  const employeeImage = "https://i.pravatar.cc/150?u=a042581f4e29026704d"; // Placeholder or from data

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
        className="fixed z-[100] bg-white rounded-lg shadow-2xl border border-gray-100 w-[280px] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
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
        <div className="p-4 flex items-center gap-3 border-b border-gray-50">
           <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
              <img src={employeeImage} alt="user" className="w-full h-full object-cover" /> 
           </div>
           <div>
              <div className="text-sm font-semibold text-gray-800">{employeeName}</div>
              <div className="text-[10px] text-gray-500">Employee ID: {data.employee?.employee_id || "-"}</div>
           </div>
        </div>

        {/* Timeline Section */}
        <div className="p-4 relative max-h-[300px] overflow-y-auto">
           {/* Vertical Line */}
           <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-gray-200"></div>

           <div className="space-y-6">
              {logs.length > 0 ? (
                logs.map((log: any, idx: number) => (
                  <div key={idx} className="flex gap-3 relative">
                     {/* Dot */}
                     <div className={`z-10 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm mt-1.5 shrink-0 ${
                        idx === logs.length - 1 ? "bg-green-500" : "bg-[#1763D0]"
                     }`}></div>
                     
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