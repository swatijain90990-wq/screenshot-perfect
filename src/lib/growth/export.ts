/** One spreadsheet-ready text table: values with commas, quotes or line breaks are quoted. */
export function toCsv(header: string[], lines: string[][]): string {
  const q = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [header, ...lines].map((l) => l.map(q).join(",")).join("\r\n");
}

/** Hands the table to the browser as a .csv download; call it straight from a click. */
export function saveCsv(file: string, header: string[], lines: string[][]) {
  // The leading mark makes spreadsheet apps read accents and other scripts correctly.
  const url = URL.createObjectURL(new Blob(["\ufeff", toCsv(header, lines)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
