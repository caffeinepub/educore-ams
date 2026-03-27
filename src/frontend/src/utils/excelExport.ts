export interface ExcelColumn {
  header: string;
  key: string;
}

export function exportToExcel(
  columns: ExcelColumn[],
  data: Record<string, unknown>[],
  filename: string,
) {
  const headers = columns.map((c) => `<th>${c.header}</th>`).join("");
  const rows = data
    .map(
      (row) =>
        `<tr>${columns.map((c) => `<td>${String(row[c.key] ?? "")}</td>`).join("")}</tr>`,
    )
    .join("");

  const xls = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>
<body><table border="1">
  <thead><tr>${headers}</tr></thead>
  <tbody>${rows}</tbody>
</table></body></html>`;

  const blob = new Blob([xls], {
    type: "application/vnd.ms-excel;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".xls") ? filename : `${filename}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}
