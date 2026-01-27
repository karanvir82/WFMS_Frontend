export function formatTime(isoString: string): string {
  if (!isoString) return "";

  let date: Date;

  // If ISO string has no timezone → treat as UTC
  if (/T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(isoString)) {
    date = new Date(isoString + "Z");
  } else {
    date = new Date(isoString);
  }

  return date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}


export function formatWorkingHours(timeString?: string): string {
  if (!timeString) return "-";
  // Accepts 'HH:MM:SS' or 'H:MM:SS'
  const parts = timeString.split(":");
  if (parts.length < 2) return timeString;
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (isNaN(hours) && isNaN(minutes)) return timeString;
  let result = "";
  if (!isNaN(hours) && hours > 0) result += `${hours}hr`;
  if (!isNaN(minutes) && minutes > 0) result += (result ? " " : "") + `${minutes}m`;
  if (!result) result = "0m";
  return result;
} 

export const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, "-");
  } catch (e) {
    return dateString;
  }
};



export const dataURLtoFile = (dataurl: string, filename: string): File => {
  const arr = dataurl.split(",");
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) u8arr[n] = bstr.charCodeAt(n);

  return new File([u8arr], filename, { type: mime });
}
