"use client";

import React, { useState } from "react";

import ExportModal from "@/shared/export/components/ExportModal";
import SummaryHeader from "@/features/attendance/summary/components/SummaryHeader";
import { useAttendanceSummaryExport } from "@/features/attendance/summary/hooks/useAttendanceSummaryExport";
import type { SummaryHeaderContainerProps } from "@/features/attendance/summary/types/summary.types";

const SummaryHeaderContainer: React.FC<SummaryHeaderContainerProps> = ({
  title,
  showDetailView,
  onNavigateAttendance,
  breadcrumbs,
  fetchSummary,
}) => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAttendanceDropdownOpen, setIsAttendanceDropdownOpen] =
    useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { handleConfirmExport } = useAttendanceSummaryExport({
    fetchSummary,
    onClose: () => setIsExportModalOpen(false),
  });

  const handleToggleAttendanceDropdown = () => {
    setIsAttendanceDropdownOpen((prev) => !prev);
  };

  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handleNavigateAttendanceClick = () => {
    onNavigateAttendance();
    setIsAttendanceDropdownOpen(false);
  };

  const handleExportClick = () => {
    setIsExportModalOpen(true);
    setIsMenuOpen(false);
  };

  return (
    <>
      <SummaryHeader
        title={title}
        showDetailView={showDetailView}
        isMenuOpen={isMenuOpen}
        isAttendanceDropdownOpen={isAttendanceDropdownOpen}
        onMenuToggle={handleToggleMenu}
        onAttendanceDropdownToggle={handleToggleAttendanceDropdown}
        onNavigateAttendanceClick={handleNavigateAttendanceClick}
        breadcrumbs={breadcrumbs}
        onExportClick={handleExportClick}
      />
      <ExportModal
        open={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onConfirm={handleConfirmExport}
      />
    </>
  );
};

export default SummaryHeaderContainer;
