import type {
  ExportField,
  ExportFileHelperOptions,
  ExportFileType,
} from "@/shared/export/types/export.types";

export const exportFileHelper = <T>({
  records,
  exportFields,
  fileType,
  fileNameBase,
}: ExportFileHelperOptions<T>) => {
  if (fileType === "csv") {
    const headers = exportFields.map((f) => f.label);
    const rows = records.map((r) =>
      exportFields
        .map((f) => {
          let value = f.get(r);
          if (value === undefined || value === null || value === "") {
            value = "N/A";
          }
          return `"${String(value).replace(/"/g, '""')}"`;
        })
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileNameBase}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  let table = "<table><tr>";
  exportFields.forEach((f) => (table += `<th>${f.label}</th>`));
  table += "</tr>";

  records.forEach((r) => {
    table += "<tr>";
    exportFields.forEach((f) => {
      let value = f.get(r);
      if (value === undefined || value === null || value === "") {
        value = "N/A";
      }
      table += `<td>${value}</td>`;
    });
    table += "</tr>";
  });
  table += "</table>";

  const blob = new Blob([table], { type: "application/vnd.ms-excel" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${fileNameBase}.xls`;
  a.click();
};
