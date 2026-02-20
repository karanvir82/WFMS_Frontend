"use client";

import React from "react";
import { Loader2 } from "lucide-react";

import Loader from "@/features/attendance/details/components/Loader";
import SitesVisitList from "@/features/attendance/details/components/SitesVisitList";
import TripMapSection from "@/features/attendance/details/components/TripMapSection";
import TypeActivityTable from "@/features/attendance/details/components/TypeActivityTable";
import ReimbursementSection from "@/features/attendance/details/components/ReimbursementSection";
import { useAttendanceDetailData } from "@/features/attendance/details/hooks/useAttendanceDetailData";
import { useAttendanceSiteSelection } from "@/features/attendance/details/hooks/useAttendanceSiteSelection";
import { useWorkTypeApproval } from "@/features/attendance/details/hooks/useWorkTypeApproval";
import { useReimbursementApproval } from "@/features/attendance/details/hooks/useReimbursementApproval";
import { useAttendanceDetailAccess } from "@/features/attendance/details/hooks/useAttendanceDetailAccess";
import type {
  AttendanceDetailAccessProps,
  AttendanceDetailTabKey,
} from "@/features/attendance/details/types/AttendanceDetail.types";

const AttendanceDetailContentContainer: React.FC<
  AttendanceDetailAccessProps
> = (accessProps) => {
  const { sessionStatus, isPM, isDH, isHR } = useAttendanceDetailAccess(accessProps);
  const {
    employeeId,
    formattedDate,
    initialTab,
    users,
    workSites,
    siteSegments,
    geoTrackingCoords,
    attendanceDataLoading,
  } = useAttendanceDetailData();
  const [activeTab, setActiveTab] = React.useState<AttendanceDetailTabKey>(
    initialTab
  );
  const tabs = [
    { key: "type", label: "Type/Activity" },
    { key: "Reimbursement", label: "Reimbursement" },
  ];
  const {
    selectedId,
    selectedSiteId,
    activeSiteId,
    tripKm,
    siteDistances,
    setTripKm,
    setSiteDistances,
    handleSelectVisit,
    handleViewMap,
  } = useAttendanceSiteSelection(workSites, siteSegments);
  const {
    typeRows,
    checkedRows,
    isHeaderChecked,
    isHeaderDisabled,
    handleHeaderCheck,
    handleRowCheck,
    typeRemarks,
    handleTypeRemarksChange,
    handleTypeStatusChange,
    isActionLoading,
    actionType,
    handleBatchAction,
    shouldDisableButtons,
  } = useWorkTypeApproval({
    employeeId,
    selectedId,
    formattedDate,
    workSites,
    isPM,
    isDH,
    isHR,
  });
  const {
    columns,
    tableData,
    setTableData,
    reimbursementLoading,
    isDirty,
    handleReimbursementSubmit,
    handleReimbursementCancel,
    reimbursementSubmitting,
  } = useReimbursementApproval({
    selectedSiteId,
    workSites,
    isPM,
    isDH,
  });
  const isLoading = sessionStatus === "loading" || attendanceDataLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />{" "}
      </div>
    );
  }

  return (
    <div className="flex-1 font-inter">
      <div className=" bg-white dark:bg-gray-900 ">
        <div className="flex flex-col border border-[#E5EDF9] rounded-[8px]">
          <div className="  px-2 py-3   bg-white mb-1  ">
            <h3 className="text-base font-medium text-[#071C50] mb-1  mx-2 w-[200px] ">
              <div
                className="relative 
      after:content-['']
      after:absolute after:left-0 after:-bottom-0.5
      after:w-1/4 after:h-[1px]
      after:bg-[#F77E16]"
              >
                Sites Visit Today 
              </div>
            </h3>
            <div className="flex gap-1 ">
              <SitesVisitList
                workSites={workSites}
                siteDistances={siteDistances}
                onSelectVisit={handleSelectVisit}
                onViewMap={handleViewMap}
              />

              <TripMapSection
                tripKm={tripKm}
                totalHours={users?.total_working_hours}
                geoTrackingCoords={geoTrackingCoords}
                siteSegments={siteSegments}
                activeSiteId={activeSiteId}
                onTripKmChange={setTripKm}
                onSiteDistanceChange={(siteId, km) =>
                  setSiteDistances((prev) => ({ ...prev, [siteId]: km }))
                }
              />
            </div>
          </div>
          <div className="border border-[#E5EDF9] rounded-[8px] mx-2 px-2 py-3 mb-2">
            <div className="flex space-x-6 justify-between">
              <div className="flex space-x-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative pb-1 text-[15.71px] font-normal transition-colors ${
                      activeTab === tab.key
                        ? "text-black after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#F77E16]"
                        : "text-gray-500 hover:text-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-sm text-black mb-2 mx-1 mt-2">
              Description from the employee or user regarding the material use
              will mention in this place.
            </p>

            {activeTab === "type" && (
              <TypeActivityTable
                rows={typeRows}
                checkedRows={checkedRows}
                isHeaderChecked={isHeaderChecked}
                isHeaderDisabled={isHeaderDisabled}
                onHeaderCheck={handleHeaderCheck}
                onRowCheck={handleRowCheck}
                onTypeStatusChange={handleTypeStatusChange}
                onTypeRemarksChange={handleTypeRemarksChange}
                typeRemarks={typeRemarks}
                isActionLoading={isActionLoading}
                isPM={isPM}
                isDH={isDH}
                isHR={isHR}
              />
            )}

            {activeTab === "Reimbursement" && (
              <ReimbursementSection
                columns={columns}
                data={tableData}
                onDataChange={setTableData}
                isLoading={reimbursementLoading}
                isPM={isPM}
                isDH={isDH}
                isDirty={isDirty}
                isSubmitting={reimbursementSubmitting}
                onSubmit={handleReimbursementSubmit}
                onCancel={handleReimbursementCancel}
              />
            )}
          </div>
        </div>

        {checkedRows.length > 0 && (
          <div className="sticky bottom-0 z-30 bg-[#F3F3F3] p-2 -mb-2">
            <div className="flex justify-between items-center">
              <div className="flex gap-3">
                <button
                  onClick={() => handleBatchAction(1)}
                  disabled={isActionLoading || shouldDisableButtons()}
                  className={`px-3 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${
                    isActionLoading || shouldDisableButtons()
                      ? "bg-gray-400 cursor-not-allowed opacity-50"
                      : "bg-[#57A566] hover:bg-[#48952A]"
                  }`}
                >
                  {isActionLoading && actionType === "approve" ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Approving...
                    </>
                  ) : (
                    `Approve (${checkedRows.length})`
                  )}
                </button>
                <button
                  onClick={() => handleBatchAction(2)}
                  disabled={isActionLoading || shouldDisableButtons()}
                  className={`px-4.5 py-1 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] transition-colors flex items-center justify-center min-w-[80px] ${
                    isActionLoading || shouldDisableButtons()
                      ? "bg-gray-400 cursor-not-allowed opacity-50"
                      : "bg-[#E74242] hover:bg-[#d63030]"
                  }`}
                >
                  {isActionLoading && actionType === "reject" ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Rejecting...
                    </>
                  ) : (
                    `Reject (${checkedRows.length})`
                  )}
                </button>
              </div>
              <div className="text-sm text-gray-600">
                {checkedRows.length} item(s) selected
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceDetailContentContainer;
