import { useState } from "react";
import { toast } from "sonner";

import { useCheckIn, useCheckOut } from "@/hooks/useAttendanceInfo";
import type { UseAttendanceCheckInOutOptions } from "@/features/attendance/records/types/attendance.types";

export const useAttendanceCheckInOut = ({
  canCreate,
  hasFullAccess,
  sessionStatus,
  isCheckedIn,
  dayCompleted,
  refetchAttendance,
  refetchAttendanceStatus,
}: UseAttendanceCheckInOutOptions) => {
  const [isProcessingAttendance, setIsProcessingAttendance] = useState(false);

  const getCurrentLocation = (): Promise<{
    latitude: number;
    longitude: number;
  }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.warn(
            "Location access denied, using default coordinates:",
            error
          );
          resolve({
            latitude: 30.7333,
            longitude: 76.7794,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  };

  const { mutateAsync: checkIn } = useCheckIn({
    onSuccess: async (res) => {
      if (res.success && res.code === 200) {
        toast.success(res.message || "Check-in marked successfully");
        await refetchAttendance?.();
        await refetchAttendanceStatus?.();
      } else {
        toast.error(res.message || "Failed to check in");
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to check in");
    },
  });

  const { mutateAsync: checkOut } = useCheckOut({
    onSuccess: async (data) => {
      if (data.success && data.code === 200) {
        toast.success(data.message || "Check-out marked successfully");
        await refetchAttendance?.();
        await refetchAttendanceStatus?.();
      } else {
        toast.error(data.message || "Error marking check-out");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error marking check-out");
    },
  });

  const handleCheckIn = async () => {
    if (sessionStatus !== "authenticated") {
      toast.error("Please wait or log in.");
      return;
    }

    if (!canCreate && !hasFullAccess) {
      toast.error("You don't have permission to check in");
      return;
    }

    setIsProcessingAttendance(true);
    try {
      const location = await getCurrentLocation();
      if (!location?.latitude || !location?.longitude) {
        throw new Error("Could not fetch location");
      }

      await checkIn({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (err) {
      console.error("Check-in failed:", err);
    } finally {
      setIsProcessingAttendance(false);
    }
  };

  const handleCheckOut = async () => {
    if (sessionStatus !== "authenticated") {
      toast.error("Please wait or log in.");
      return;
    }

    if (!canCreate && !hasFullAccess) {
      toast.error("You don't have permission to check out");
      return;
    }

    setIsProcessingAttendance(true);
    try {
      const location = await getCurrentLocation();
      await checkOut({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (err) {
      console.error("Check-out error:", err);
    } finally {
      setIsProcessingAttendance(false);
    }
  };

  const handleAttendanceClick = () => {
    if (dayCompleted || isProcessingAttendance) return;
    if (isCheckedIn) {
      handleCheckOut();
    } else {
      handleCheckIn();
    }
  };

  return {
    isProcessingAttendance,
    handleAttendanceClick,
  };
};
