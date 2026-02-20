import type { TravelLogData } from "@/types/Reburisment";

import type {
  WorkTypeHistoryItem,
} from "@/features/attendance/details/types/AttendanceDetail.types";

export const formatDateForApi = (dateString: string | null) => {
  if (!dateString) {
    return new Date().toISOString().split("T")[0];
  }

  let date: Date;

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    date = new Date(dateString);
  } else if (dateString.includes("/") || dateString.includes("-")) {
    const parts = dateString.split(/[\/\-]/);
    if (parts.length === 3) {
      const day = parts[0].padStart(2, "0");
      const month = parts[1].padStart(2, "0");
      const year = parts[2];
      const fullYear = year.length === 2 ? `20${year}` : year;
      date = new Date(`${fullYear}-${month}-${day}`);
    } else {
      return new Date().toISOString().split("T")[0];
    }
  } else {
    return new Date().toISOString().split("T")[0];
  }

  if (isNaN(date.getTime())) {
    return new Date().toISOString().split("T")[0];
  }

  return date.toISOString().split("T")[0];
};

export const haversineDistanceKm = (
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export const buildHistory = (
  workType: any,
  approvalStatusMap: Record<number, string>
): WorkTypeHistoryItem[] => {
  const history: WorkTypeHistoryItem[] = [];

  if (workType.status?.code === 5) {
    history.push({
      role: "employee",
      status: "Completed",
      date: workType?.work_ended_at || "",
    });
  }
  if (workType.status?.code === 3) {
    history.push({
      role: "employee",
      status: "Pending",
      date: workType?.work_ended_at || "",
    });
  }

  if (workType.pm && workType.pm.status !== 0) {
    history.push({
      role: "Project Manager",
      status: approvalStatusMap[workType.pm.status],
      date: workType.pm?.approved_at || "",
    });
  }

  if (workType.ops && workType.ops.status !== 0) {
    history.push({
      role: "Delivery Head",
      status: approvalStatusMap[workType.ops.status],
      date: workType.ops?.approved_at || "",
    });
  }

  if (workType.admin && workType.admin.status !== 0) {
    history.push({
      role: "Admin",
      status: approvalStatusMap[workType.admin.status],
      date: workType.admin?.approved_at || "",
    });
  }

  return history;
};

export const hasTravelLogChanges = (
  currentLogs: TravelLogData[] = [],
  originalLogs: TravelLogData[] = []
): boolean => {
  if (!currentLogs.length && !originalLogs.length) return false;
  if (currentLogs.length !== originalLogs.length) return true;

  return currentLogs.some((log, i) => {
    const original = originalLogs[i];
    if (!original) return true;

    return (
      log.pmApprovedAmount !== original.pmApprovedAmount ||
      log.pmRemarks !== original.pmRemarks ||
      log.dhApprovedAmount !== original.dhApprovedAmount ||
      log.dhRemarks !== original.dhRemarks
    );
  });
};
