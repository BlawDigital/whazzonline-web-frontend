import { describe, expect, it } from "vitest";
import { policyDocuments } from "./policyDocuments";

function documentText(key: keyof typeof policyDocuments) {
  return policyDocuments[key].blocks
    .map((block) =>
      block.kind === "table"
        ? block.rows.flat().join(" ")
        : block.text,
    )
    .join(" ");
}

describe("official policy document content", () => {
  it("includes all six supplied policies with their section and table content", () => {
    expect(Object.keys(policyDocuments).sort()).toEqual([
      "cookie",
      "delivery",
      "privacy",
      "returns",
      "terms",
      "vendor",
    ]);

    for (const document of Object.values(policyDocuments)) {
      expect(document.blocks.some((block) => block.kind === "heading")).toBe(
        true,
      );
      expect(document.blocks.some((block) => block.kind === "table")).toBe(
        true,
      );
      const lastBlock = document.blocks.at(-1);
      expect(lastBlock?.kind).toBe("paragraph");
      if (lastBlock?.kind === "paragraph")
        expect(lastBlock.text).toMatch(/^Last updated:/);
    }
  });

  it("retains key content from each mapped legal document", () => {
    expect(documentText("cookie")).toContain("Strictly necessary");
    expect(documentText("delivery")).toContain("48 hours");
    expect(documentText("privacy")).toContain("Nigeria Data Protection Act");
    expect(documentText("returns")).toContain("5 business days");
    expect(documentText("terms")).toContain("Federal Republic of Nigeria");
    expect(documentText("vendor")).toContain("counterfeit");
  });
});
