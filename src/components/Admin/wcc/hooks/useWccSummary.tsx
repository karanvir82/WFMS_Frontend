import { useMemo } from "react";
import { WccResponse } from "../types/wcc.types";
import { ArrowDownLeft } from "lucide-react";

export const useWccSummary = (data?: WccResponse["data"]) => {
  return useMemo(() => {
    if (!data) return [];

    const po = data.po as any;

    return [
      {
        title: "Client",
        count: po?.client_id?.name || "-",
        icon: (
          <ArrowDownLeft
            size={25}
            strokeWidth={2}
            className="text-orange-light-2 rounded-full"
          />
        ),
        bg: "bg-orange-light-1",
      },
      { title: "Circle", count: po?.circle?.name || "-" },
      { title: "Project", count: po?.project?.name || "-" },
      { title: "PO Date", count: po?.po_date || "-" },
      { title: "PO Number", count: po?.po_number || "-" },
      { title: "Quantity", count: po?.quantity ?? "-" },
      { title: "Location", count: po?.location || "-" },
      { title: "Valid From", count: po?.valid_from || "-" },
      { title: "Valid To", count: po?.valid_to || "-" },
    ];
  }, [data]);
};

export default useWccSummary;
