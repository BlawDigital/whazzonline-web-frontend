import type { JSX, ReactNode } from "react";
import { Link } from "react-router-dom";
import { CommerceLayout } from "../../features/checkout/components/CommerceLayout";
import {
  VendorPolicyDownload,
  VendorPolicyHeader,
} from "../../shared/legal/VendorPolicyPresentation";
import { policyDocuments } from "./policyDocuments";

type PolicyKey = keyof typeof policyDocuments;
type PolicyBlock = (typeof policyDocuments)[PolicyKey]["blocks"][number];

function PolicyBlocks({
  blocks,
  headingOffset = 0,
}: {
  blocks: readonly PolicyBlock[];
  headingOffset?: number;
}) {
  const rendered: ReactNode[] = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (block.kind === "listItem") {
      const items: string[] = [];
      while (index < blocks.length && blocks[index].kind === "listItem") {
        const item = blocks[index];
        if (item.kind === "listItem") items.push(item.text);
        index += 1;
      }
      index -= 1;
      rendered.push(
        <ul
          key={`list-${index}`}
          className="my-4 list-disc space-y-2 pl-6 text-sm leading-7 text-slate-700 sm:text-base"
        >
          {items.map((item, itemIndex) => (
            <li key={`${itemIndex}-${item}`}>{item}</li>
          ))}
        </ul>,
      );
    } else if (block.kind === "heading") {
      const level = Math.min(4, block.level + headingOffset);
      const Heading = `h${level}` as
        "h2" | "h3" | "h4" satisfies keyof JSX.IntrinsicElements;
      rendered.push(
        <Heading
          key={`heading-${index}`}
          className="mb-3 mt-8 text-xl font-semibold leading-snug text-slate-900 sm:text-2xl"
        >
          {block.text}
        </Heading>,
      );
    } else if (
      block.kind === "paragraph" &&
      /^\d+\.\s+\p{Lu}/u.test(block.text)
    ) {
      const Heading = headingOffset > 0 ? "h3" : "h2";
      rendered.push(
        <Heading
          key={`section-heading-${index}`}
          className="mb-3 mt-8 text-xl font-semibold leading-snug text-slate-900 sm:text-2xl"
        >
          {block.text}
        </Heading>,
      );
    } else if (block.kind === "paragraph") {
      rendered.push(
        <p
          key={`paragraph-${index}`}
          className="my-4 whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base sm:leading-8"
        >
          {block.text}
        </p>,
      );
    } else {
      rendered.push(
        <div
          key={`table-${index}`}
          className="my-6 overflow-x-auto rounded-xl border border-slate-200"
          tabIndex={0}
          role="region"
          aria-label="Policy table. Scroll horizontally to view all columns."
        >
          <table className="w-full min-w-max border-collapse text-left text-sm">
            {block.rows.length > 0 && (
              <thead className="bg-[#eef8f3] text-slate-900">
                <tr>
                  {block.rows[0].map((cell, cellIndex) => (
                    <th
                      key={cellIndex}
                      scope="col"
                      className="border-b border-slate-200 px-4 py-3 font-semibold"
                    >
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-slate-200">
              {block.rows.slice(1).map((row, rowIndex) => (
                <tr key={rowIndex} className="align-top even:bg-slate-50/70">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="max-w-sm whitespace-pre-line px-4 py-3 leading-6 text-slate-700"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
    }
  }

  return <>{rendered}</>;
}

function documentBody(key: PolicyKey) {
  const document = policyDocuments[key];
  const firstHeadingIndex = document.blocks.findIndex(
    (block) => block.kind === "heading" && block.level === 1,
  );
  return document.blocks.filter((_, index) => index !== firstHeadingIndex);
}

function PolicyDocumentSection({
  documentKey,
  headingOffset = 0,
}: {
  documentKey: PolicyKey;
  headingOffset?: number;
}) {
  const blocks = documentBody(documentKey);
  const sourceDate =
    blocks[0]?.kind === "paragraph" &&
    !blocks[0].text.toLowerCase().startsWith("last updated:")
      ? blocks[0].text
      : undefined;

  return (
    <>
      {sourceDate && (
        <p className="mt-2 text-sm text-slate-500">
          Document date: {sourceDate}
        </p>
      )}
      <PolicyBlocks
        blocks={sourceDate ? blocks.slice(1) : blocks}
        headingOffset={headingOffset}
      />
    </>
  );
}

export function PolicyPage({ documentKey }: { documentKey: PolicyKey }) {
  if (documentKey === "vendor") {
    return (
      <CommerceLayout>
        <main className="vendor-policy">
          <div className="vendor-policy__content">
            <VendorPolicyHeader />
            <article className="vendor-policy__card [&>p:first-child]:mt-0">
              <PolicyDocumentSection documentKey="vendor" />
            </article>
            <div className="vendor-policy__footer">
              <VendorPolicyDownload />
            </div>
          </div>
        </main>
      </CommerceLayout>
    );
  }
  const document = policyDocuments[documentKey];
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="rounded-3xl bg-[#f3f8f5] px-5 py-8 sm:px-9 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
            <Link
              to="/"
              className="underline underline-offset-4 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-[#085E55]"
            >
              Home
            </Link>
            <span className="px-2" aria-hidden="true">
              /
            </span>
            <span>Legal</span>
          </nav>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {document.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
            This page presents the policy text supplied by Whazzonline.
          </p>
        </header>
        <article className="mt-6 rounded-2xl border border-slate-200 bg-white px-5 py-6 sm:px-8 sm:py-9">
          <PolicyDocumentSection documentKey={documentKey} />
        </article>
      </main>
    </CommerceLayout>
  );
}

export function ShippingReturnsPage() {
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="rounded-3xl bg-[#f3f8f5] px-5 py-8 sm:px-9 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
            <Link
              to="/"
              className="underline underline-offset-4 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-[#085E55]"
            >
              Home
            </Link>
            <span className="px-2" aria-hidden="true">
              /
            </span>
            <span>Policies</span>
          </nav>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Shipping, returns and cancellations
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
            Review both official policies below. Delivery and fulfilment terms
            are followed by the separate cancellation, return and refund rules.
          </p>
          <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-3">
            <a
              href="#delivery-policy"
              className="min-h-11 rounded-full border border-[#085E55]/20 bg-white px-4 py-3 text-sm font-medium text-[#085E55] hover:bg-[#eef8f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
            >
              Delivery & shipping
            </a>
            <a
              href="#returns-policy"
              className="min-h-11 rounded-full border border-[#085E55]/20 bg-white px-4 py-3 text-sm font-medium text-[#085E55] hover:bg-[#eef8f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
            >
              Returns & refunds
            </a>
          </nav>
        </header>

        <div className="mt-6 space-y-6">
          <section
            id="delivery-policy"
            aria-labelledby="delivery-heading"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white px-5 py-6 sm:px-8 sm:py-9"
          >
            <h2
              id="delivery-heading"
              className="text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl"
            >
              Delivery, shipping and fulfilment
            </h2>
            <PolicyDocumentSection documentKey="delivery" headingOffset={1} />
          </section>
          <section
            id="returns-policy"
            aria-labelledby="returns-heading"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white px-5 py-6 sm:px-8 sm:py-9"
          >
            <h2
              id="returns-heading"
              className="text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl"
            >
              Refunds, returns and cancellations
            </h2>
            <PolicyDocumentSection documentKey="returns" headingOffset={1} />
          </section>
        </div>
      </main>
    </CommerceLayout>
  );
}
