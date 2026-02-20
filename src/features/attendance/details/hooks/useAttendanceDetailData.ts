"use client";

import { useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";

import {
  attendanceDetailHref,
  attendanceDetailLabel,
  AttendanceHref,
  attendanceLabel,
} from "@/utils/breadCrumbsConstant";
import {
  useGeoTrackingByEmployeeAndDate,
  useWorkSitesByEmployeeAndDate,
} from "@/hooks/useAttendanceDetail";
import { formatDateForApi } from "@/features/attendance/details/utils/AttendanceDetailHelper";
import type { AttendanceDetailTabKey } from "@/features/attendance/details/types/AttendanceDetail.types";

export const useAttendanceDetailData = () => {
  const params = useParams();
  const employeeId = Number(params?.id);
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date");
  const formattedDate = formatDateForApi(selectedDate);

  const initialTab =
    (searchParams.get("tab") as AttendanceDetailTabKey) ||
    (params?.tab as AttendanceDetailTabKey);

  const {
    data: workSitesData,
    isLoading: attendanceDataLoading,
  } = useWorkSitesByEmployeeAndDate(employeeId, formattedDate);

  const { data: geoData } = useGeoTrackingByEmployeeAndDate(
    employeeId,
    formattedDate
  );

  const users = workSitesData?.data?.employee;
  const workSites = workSitesData?.data?.work_sites ?? [];
  const attendanceLogs = workSitesData?.data?.attendance_logs;

  const breadcrumbItems = [
    { label: attendanceLabel, href: AttendanceHref },
    {
      label: attendanceDetailLabel,
      href: attendanceDetailHref(employeeId, selectedDate || ""),
    },
  ];

  const siteSegments = useMemo(() => {
    return workSites
      .filter(
        (w: any) =>
          typeof w.emp_marked_latitude === "number" &&
          typeof w.emp_marked_longitude === "number" &&
          typeof w.site?.latitude === "number" &&
          typeof w.site?.longitude === "number"
      )
      .map((w: any) => ({
        siteId: w.site.id,
        siteName: w.site.name,
        start: {
          lat: w.emp_marked_latitude as number,
          lng: w.emp_marked_longitude as number,
        },
        end: {
          lat: w.site.latitude as number,
          lng: w.site.longitude as number,
        },
      }));
  }, [workSites]);

  const geoTrackingCoords =
    geoData?.data
      ?.filter(
        (item: any) =>
          typeof item.latitude === "number" &&
          typeof item.longitude === "number"
      )
      .map((item: any) => ({
        lat: item.latitude,
        lng: item.longitude,
      })) ?? [];

  return {
    employeeId,
    selectedDate,
    formattedDate,
    initialTab,
    users,
    workSites,
    attendanceLogs,
    siteSegments,
    geoTrackingCoords,
    breadcrumbItems,
    attendanceDataLoading,
  };
};
