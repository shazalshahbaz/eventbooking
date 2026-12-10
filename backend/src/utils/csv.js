// Excel formula injection se bachao: = + - @ se shuru hone wali value ke aage '
const safeCell = (value) => {
  let s = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const toCsv = (header, rows) =>
  "\uFEFF" + [header, ...rows].map((r) => r.map(safeCell).join(",")).join("\r\n");

export const sendCsv = (res, fileName, csv) => {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.status(200).send(csv);
};