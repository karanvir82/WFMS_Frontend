export const WCC_STATUS_COLORS: Record<string, string> = {
  Accepted: "text-green-light-9",
  Reject: "text-red-light-1",
  "Reject with Amendment": "text-red-light-1",
  Submit: "text-blue-light-2",
  Invoiced:"text-gray-16",
  Default: "text-yellow-light-3",
};

export const getWccStatusColor = (status: string) => {
  return WCC_STATUS_COLORS[status] || WCC_STATUS_COLORS.Default;
};
