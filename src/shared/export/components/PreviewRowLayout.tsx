import type { PreviewRowProps } from "@/shared/export/types/export.types";
import { AlertTriangle, ChevronDown, ChevronUp, Download } from "lucide-react";

export const PreviewRowLayout: React.FC<PreviewRowProps> = ({
  label,
  sectionKey,
  openSection,
  toggleSection,
  details,
  previewData,
}) => {
  const isOpen = openSection === sectionKey;
  const isSkippedSection = sectionKey === "skipped";

  const handleDownloadCSV = () => {
    if (!previewData) return;

    const rows = (previewData?.logs || []).filter(
      (row: any) => Array.isArray(row.error) && row.error.length > 0
    );

    if (rows.length === 0) return;

    const headers = Object.keys(previewData?.mapped_columns || {});
    headers.push("errors");

    const csvRows = [headers.join(",")];

    rows.forEach((row: any) => {
      const rowData = headers.map((h) => {
        if (h === "errors") {
          return `"${row.error?.join(" | ") || "N/A"}"`;
        }
        const val = row[h];
        return `"${val === undefined || val === null || val === "" ? "N/A" : val}"`;
      });
      csvRows.push(rowData.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    link.download = "skipped_rows.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex justify-between items-center px-4 py-2 mb-3 bg-[#F9FBFF] border rounded-md">
        <div className="flex items-center gap-2 text-black">
          <AlertTriangle size={16} className="text-[#F8B400]" />
          <span className="text-lg font-normal">{label}</span>
        </div>

        <div className="flex gap-3 items-center">
          {!isOpen && (
            <button
              onClick={() => toggleSection(sectionKey)}
              className="text-[#1763D0] flex items-center gap-1"
            >
              View Details <ChevronDown size={16} />
            </button>
          )}

          {isOpen && isSkippedSection && (
            <button
              onClick={handleDownloadCSV}
              className="text-[#1763D0] flex items-center gap-1"
            >
              Download skipped rows <Download size={16} />
            </button>
          )}

          {isOpen && (
            <button
              onClick={() => toggleSection(sectionKey)}
              className="text-[#1763D0] flex items-center gap-1"
            >
              Hide Details <ChevronUp size={16} />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="bg-[#FAFAFA] px-4 py-2 text-xs border rounded-md mt-1">
          {(!details || details.length === 0) && (
            <p className="text-[13px] text-gray-600 italic">
              No data available.
            </p>
          )}

          {isSkippedSection ? (
            <>
              {Array.isArray(details) &&
                typeof details[0] === "object" &&
                "error" in details[0] && (
                  <ul className="list-disc pl-4 py-1 text-[13px]">
                    {details.map((log: any, idx: number) =>
                      log.error?.map((msg: string, i: number) => (
                        <li
                          className="font-normal text-base text-black"
                          key={`${idx}-${i}`}
                        >
                          Row {log.row_number}: {msg}
                        </li>
                      ))
                    )}
                  </ul>
                )}
            </>
          ) : (
            <>
              {Array.isArray(details) && typeof details[0] === "string" && (
                <ul className="list-disc pl-4 text-[13px]">
                  {details.map((item: string, idx: number) => (
                    <li className="font-normal text-base text-black" key={idx}>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
