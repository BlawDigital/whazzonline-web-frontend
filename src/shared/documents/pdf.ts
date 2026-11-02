export type PdfLine = { text: string; bold?: boolean; size?: number };
// PDF strings use WinAnsi escapes so offsets remain byte-exact, including accented names.
function pdfText(value: string) {
  return value
    .normalize("NFC")
    .replace(/₦/g, "NGN ")
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\xff]/g, " ")
    .replace(/[()\\]|[\x80-\xff]/g, (char) =>
      char.charCodeAt(0) > 127
        ? `\\${char.charCodeAt(0).toString(8).padStart(3, "0")}`
        : `\\${char}`,
    );
}
export function documentPdf(lines: PdfLine[]) {
  const pages: string[][] = [[]];
  let y = 790;
  for (const line of lines) {
    const size = line.size ?? 11;
    const limit = Math.floor(500 / (size * 0.56));
    const parts = line.text.split(/\r?\n/).flatMap((text) => {
      const result: string[] = [];
      while (text.length > limit) {
        const cut = text.lastIndexOf(" ", limit);
        const at = cut > 0 ? cut : limit;
        result.push(text.slice(0, at));
        text = text.slice(at).trimStart();
      }
      return [...result, text];
    });
    for (const text of parts) {
      if (y < 60) {
        pages.push([]);
        y = 790;
      }
      pages[pages.length - 1].push(
        `BT /${line.bold ? "F2" : "F1"} ${size} Tf 48 ${y} Td (${pdfText(text)}) Tj ET`,
      );
      y -= size + 7;
    }
    y -= 3;
  }
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  ];
  const kids: number[] = [];
  pages.forEach((commands, index) => {
    const pageId = objects.length + 1,
      streamId = pageId + 1;
    kids.push(pageId);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamId} 0 R >>`,
    );
    const stream = [
      ...commands,
      `BT /F1 9 Tf 48 30 Td (Whazzonline | Page ${index + 1} of ${pages.length}) Tj ET`,
    ].join("\n");
    objects.push(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
  });
  objects[1] = `<< /Type /Pages /Count ${pages.length} /Kids [${kids.map((id) => `${id} 0 R`).join(" ")}] >>`;
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join(
      "",
    )}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}
export function downloadPdf(name: string, lines: PdfLine[]) {
  const url = URL.createObjectURL(
    new Blob([documentPdf(lines)], { type: "application/pdf" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${name.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
