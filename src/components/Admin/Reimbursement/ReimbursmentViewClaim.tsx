import React from "react";
import { X } from "lucide-react";

interface ViewClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  // New prop to receive coordinates
  position?: { top: number; right: number }; 
}

export const ViewClaimModal: React.FC<ViewClaimModalProps> = ({ isOpen, onClose, data, position }) => {
  if (!isOpen) return null;

  const timeline = [
    { status: "Submitted", date: "06-07-2025", active: true },
    { status: "Approved by PM", date: "07-07-2025", active: true, remark: "Remarks by PM" },
    { status: "Approved by DH", date: "08-07-2025", active: true, remark: "Remarks by DH" },
  ];

  return (
    <>
      {/* 1. Invisible Backdrop to handle "Click Outside" to close */}
      <div 
        className="fixed inset-0 z-[99] bg-transparent" 
        onClick={onClose} 
      />

      {/* 2. The Modal Positioned explicitly */}
      <div 
        className="fixed z-[100] bg-white rounded-lg shadow-2xl border border-gray-100 w-[200px] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        style={{
           // If position is provided, use it. Otherwise fallback to center/default.
           top: position ? position.top : '50%', 
           right: position ? position.right : '50%',
        }}
        onClick={(e) => e.stopPropagation()} 
      >
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">
           <X size={14} />
        </button>

        <div className="p-4 flex items-center gap-3 border-b border-gray-50">
           <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
              <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="user" /> 
           </div>
           <div>
              <div className="text-sm font-semibold text-gray-800">{data?.employee_name || "Employee"}</div>
              <div className="text-[10px] text-gray-500">Engineer</div>
           </div>
        </div>

        <div className="p-4 relative">
           {/* Vertical Line */}
           <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-gray-200"></div>

           <div className="space-y-6">
              {timeline.map((step, idx) => (
                 <div key={idx} className="flex gap-3 relative">
                    <div className="z-10 w-2.5 h-2.5 rounded-full bg-[#1763D0] border-2 border-white shadow-sm mt-1.5"></div>
                    <div>
                       <div className="text-xs font-medium text-gray-800">{step.status}</div>
                       <div className="text-[10px] text-gray-400">{step.date}</div>
                       {step.remark && (
                          <div className="text-[10px] text-gray-500 italic mt-0.5">{step.remark}</div>
                       )}
                    </div>
                 </div>
              ))}
           </div>
        </div>
      </div>
    </>
  );
};