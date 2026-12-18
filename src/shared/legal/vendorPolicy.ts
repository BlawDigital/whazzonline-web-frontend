import { policyDocuments } from "../../pages/FooterPages/policyDocuments";
import { downloadPdf, type PdfLine } from "../documents/pdf";

export const vendorPolicyPath = "/vendor-terms";
export const vendorPolicyTitle = "Vendor Terms & Policy";
export const vendorPolicyUpdated = "29th Oct, 2026";

const blocks = policyDocuments.vendor.blocks;
export const vendorPolicyPreview = blocks
  .flatMap((block) =>
    "text" in block &&
    block.text !== "Oct 23, 2026" &&
    !(block.kind === "heading" && block.level === 1)
      ? [block.text]
      : [],
  )
  .join("\n")
  .split(" and real photos of the item.")[0];

export function downloadVendorPolicy() {
  const lines = blocks.flatMap<PdfLine>((block) => {
    if (block.kind === "table") {
      const [headers, ...rows] = block.rows;
      return rows.flatMap((row) =>
        row.map((text, index) => ({ text: `${headers[index]}: ${text}` })),
      );
    }
    if (block.kind === "heading") {
      return [
        { text: block.text, bold: true, size: block.level === 1 ? 16 : 13 },
      ];
    }
    return [
      { text: block.kind === "listItem" ? `- ${block.text}` : block.text },
    ];
  });
  downloadPdf("whazzonline-vendor-terms-and-policy", lines);
}
