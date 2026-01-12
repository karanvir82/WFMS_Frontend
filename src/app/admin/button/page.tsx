"use client";

import React, { useState } from "react";
import { Button } from "@/components/Admin/ui/button";
import { 
    PlusCircle, 
    CalendarClock, 
    ChevronDown, 
    X, 
    MoreHorizontal, 
    Search 
} from "lucide-react";

export default function ButtonTestPage() {
    // State to test loading interaction for the "PAY" button
    const [isPaying, setIsPaying] = useState(false);

    const handlePayClick = () => {
        setIsPaying(true);
        // Simulate API call
        setTimeout(() => setIsPaying(false), 2000);
    };

    return (
        <div className="p-10 space-y-12 bg-gray-50 min-h-screen font-sans">
            
            <div className="border-b pb-4">
                <h1 className="text-2xl font-bold text-gray-800">Component Design System</h1>
                <p className="text-gray-500">Verifying button styles against dashboard screenshots.</p>
            </div>

            {/* SCENARIO 1: DISBURSEMENT LIST (The "PAY" Button) */}
            <section className="space-y-4">
                <h2 className="text-lg font-semibold border-l-4 border-[#1763D0] pl-3">
                    Scenario 1: Disbursement List
                </h2>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <p className="mb-4 text-sm text-gray-500">
                        Used inside the table rows for immediate actions.
                    </p>
                    
                    <div className="flex items-center gap-4">
                        {/* Standard State */}
                        <Button 
                            variant="secondary" 
                            size="xs" 
                            onClick={() => alert("Paid!")}
                        >
                            PAY
                        </Button>

                    </div>
                </div>
            </section>

            {/* SCENARIO 2: REIMBURSEMENT LIST (Top Actions) */}
            <section className="space-y-4">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    
                    
                    <div className="flex items-center gap-4">
                        <Button 
                            variant="primary" 
                            size="md" 
                            rightIcon={<PlusCircle size={18} />}
                        >
                            Add New Claim
                        </Button>

                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="border border-gray-200 rounded"
                        >
                            <MoreHorizontal size={16} />
                        </Button>
                    </div>
                </div>
            </section>

            {/* SCENARIO 3: FILTER BAR & PAGINATION */}
            <section className="space-y-4">
                
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Date Filter */}
                        <Button 
                            variant="filter" 
                            size="sm" 
                            leftIcon={<CalendarClock size={16} />} 
                            rightIcon={<ChevronDown size={16} />}
                        >
                            Select Date
                        </Button>

                        {/* Active Date Filter (Simulated) */}
                        <Button 
                            variant="filter" 
                            size="sm" 
                            leftIcon={<CalendarClock size={16} />} 
                            rightIcon={<ChevronDown size={16} />}
                        >
                            Today
                        </Button>

                        {/* Add Filter */}
                        <Button variant="filter" size="sm">
                            Add Filter +
                        </Button>

                        {/* Clear Filter (Danger) */}
                        <Button 
                            variant="danger" 
                            size="sm" 
                            leftIcon={<X size={16} />}
                        >
                            Clear
                        </Button>
                    </div>

                    <div className="mt-6 pt-4 border-t flex items-center gap-2">
                        <p className="text-xs text-gray-400 mr-2">Pagination Controls:</p>
                        <Button variant="outline" size="sm">Previous</Button>
                        <Button variant="outline" size="sm">Next</Button>
                    </div>
                </div>
            </section>
        </div>
    );
}