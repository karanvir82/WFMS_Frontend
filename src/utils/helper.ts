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
