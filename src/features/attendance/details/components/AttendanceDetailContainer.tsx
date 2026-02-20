"use client";

import React from "react";

import AttendanceDetailContentContainer from "@/features/attendance/details/components/AttendanceDetailContentContainer";
import AttendanceDetailHeaderContainer from "@/features/attendance/details/components/AttendanceDetailHeaderContainer";
import type { AttendanceDetailContainerProps } from "@/features/attendance/details/types/AttendanceDetail.types";

const AttendanceDetailContainer: React.FC<AttendanceDetailContainerProps> = ({
  accessProps,
}) => {
  return (
    <>
      <AttendanceDetailHeaderContainer {...accessProps} />
      <AttendanceDetailContentContainer {...accessProps} />
    </>
  );
};

export default AttendanceDetailContainer;
