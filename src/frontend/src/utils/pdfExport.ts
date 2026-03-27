export interface PDFColumn {
  header: string;
  key: string;
}

export function exportToPDF(
  title: string,
  columns: PDFColumn[],
  data: Record<string, unknown>[],
  _filename: string,
) {
  const rows = data
    .map(
      (row) =>
        `<tr>${columns.map((col) => `<td style="border:1px solid #ccc;padding:6px 10px;font-size:12px">${String(row[col.key] ?? "")}</td>`).join("")}</tr>`,
    )
    .join("");

  const headers = columns
    .map(
      (col) =>
        `<th style="border:1px solid #ccc;padding:6px 10px;background:#1e293b;color:#fff;font-size:12px;text-align:left">${col.header}</th>`,
    )
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>
    body{font-family:Arial,sans-serif;margin:20px;}
    h1{font-size:18px;margin-bottom:4px;}
    p{font-size:11px;color:#666;margin-bottom:12px;}
    table{border-collapse:collapse;width:100%;}
    tr:nth-child(even) td{background:#f8fafc;}
    @media print{body{margin:0;}}
  </style></head><body>
    <h1>${title}</h1>
    <p>Generated on ${new Date().toLocaleString()}</p>
    <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
  </body></html>`;

  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
  }, 250);
}
