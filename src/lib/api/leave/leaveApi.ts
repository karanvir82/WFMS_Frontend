import { ApplyLeavePayload, LeaveResponse } from "@/types/leave";
import httpClient from "../httpClient";

export async function applyLeaveApi(payload: ApplyLeavePayload): Promise<LeaveResponse> {
  const formData = new FormData();

  formData.append("leave_type", payload.leave_type);
  formData.append("from_date", payload.from_date);
  formData.append("to_date", payload.to_date);

  if (payload.reason) {
    formData.append("reason", payload.reason);
  }

  if (payload.attachment) {
    const fileName = payload.attachment instanceof File 
      ? payload.attachment.name 
      : "receipt_capture.png";
    formData.append("attachment", payload.attachment, fileName);
  }

  const response = await httpClient.post<LeaveResponse>(
    "/attendance/apply-leave", 
    formData, 
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  // --- THE FIX IS HERE ---
  // If logical success is false, throw an error manually
  if (!response.data.success) {
    // We throw the backend message so the UI can display "Leave dates overlap..."
    throw new Error(response.data.message || "Failed to apply leave"); 
  }

  return response.data;
}