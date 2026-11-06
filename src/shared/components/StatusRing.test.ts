import { expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StatusRing } from "./StatusRing";
const markup = (count: number, viewed: boolean[] = []) =>
  renderToStaticMarkup(
    createElement(StatusRing, {
      count,
      viewed,
      children: createElement("img", {
        src: "latest.jpg",
        alt: "Latest story",
      }),
    }),
  );
it("renders one hollow arc per story with a separate clipped thumbnail", () => {
  expect(markup(1).match(/<circle/g)).toHaveLength(1);
  expect(markup(3).match(/<circle/g)).toHaveLength(3);
  expect(markup(12).match(/<circle/g)).toHaveLength(12);
  expect(markup(3)).toContain("fill-none");
  expect(markup(3)).toContain('src="latest.jpg"');
  expect(markup(3)).toContain("overflow-hidden rounded-full");
});
it("colours each viewed segment grey while keeping new segments green", () => {
  const partial = markup(3, [true, false, true]);
  expect(partial.match(/stroke="#9ca3af"/g)).toHaveLength(2);
  expect(partial.match(/stroke="#22b162"/g)).toHaveLength(1);
});
