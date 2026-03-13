import { toast } from "sonner";

export const useExportData = () => {
  const exportFile = async ({
    fetchData,
    fields,
    fileName,
    fileType,
  }: {
    fetchData: () => Promise<any[]>;
    fields: {
      key: string;
      label: string;
      get: (row: any) => any;
    }[];
    fileName: string;
    fileType: "csv" | "xls";
  }) => {
    try {
      const records = await fetchData();

      if (!records.length) {
        toast.error("No data found");
        return;
      }

      if (fileType === "csv") {
        const headers = fields.map((f) => f.label);

        const rows = records.map((r) =>
          fields
            .map((f) => {
              let value = f.get(r);
              if (!value) value = "N/A";
              return `"${String(value).replace(/"/g, '""')}"`;
            })
            .join(",")
        );

        const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");

        const blob = new Blob([csv], {
          type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        let table = "<table><tr>";
        fields.forEach((f) => (table += `<th>${f.label}</th>`));
        table += "</tr>";

        records.forEach((r) => {
          table += "<tr>";
          fields.forEach((f) => {
            let value = f.get(r);
            if (!value) value = "N/A";
            table += `<td>${value}</td>`;
          });
          table += "</tr>";
        });

        table += "</table>";

        const blob = new Blob([table], {
          type: "application/vnd.ms-excel",
        });

        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${fileName}.xls`;
        a.click();
      }

      toast.success("Exported successfully");
    } catch (error) {
      toast.error("Export failed");
    }
  };

  return { exportFile };
};
