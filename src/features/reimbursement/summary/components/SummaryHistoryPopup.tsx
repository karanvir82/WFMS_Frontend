"use client";

import React from "react";

import type { SummaryHistoryPopupProps } from "../types/summary.types";

const SummaryHistoryPopup: React.FC<SummaryHistoryPopupProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[99] bg-transparent"
      onClick={onClose}
    />
  );
};

export default SummaryHistoryPopup;
