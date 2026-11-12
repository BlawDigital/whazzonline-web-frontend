// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoryViewer } from "./StoryViewer";
import { STORY_IMAGE_DURATION, type Story } from "./storyModels";
vi.mock("../seller/api/sellerApi", () => ({
  assetUrl: (value?: string) => value,
}));
vi.mock("../../app/hooks", () => ({
  useAppSelector: (
    select: (state: { auth: { accessToken: null } }) => unknown,
  ) => select({ auth: { accessToken: null } }),
}));
const post = (id: string, merchant = "a", type = "IMAGE"): Story => ({
  id,
  title: id,
  caption: "",
  topic: "UPDATE",
  mediaUrl: `${id}.png`,
  mediaType: type,
  createdAt: new Date("2026-11-02T12:00:00Z").toISOString(),
  merchant: { userId: merchant, storeName: merchant },
});
describe("story playback in the viewer", () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({
      toFake: [
        "setInterval",
        "clearInterval",
        "setTimeout",
        "clearTimeout",
        "Date",
        "performance",
      ],
    });
    vi.setSystemTime("2026-11-02T12:00:00Z");
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
    HTMLElement.prototype.setPointerCapture = vi.fn();
    HTMLElement.prototype.hasPointerCapture = () => true;
    HTMLElement.prototype.releasePointerCapture = vi.fn();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(() => root.unmount());
    host.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  async function render(
    stories: Story[],
    onClose = vi.fn(),
    viewKind: "story" | "offer" = "story",
  ) {
    await act(() =>
      root.render(
        <MemoryRouter>
          <StoryViewer
            stories={stories}
            onClose={onClose}
            viewKind={viewKind}
          />
        </MemoryRouter>,
      ),
    );
    return onClose;
  }
  const media = () =>
    host.querySelector<HTMLImageElement>("img.whazz-story-media")!;
  const stage = () => host.querySelector<HTMLElement>(".whazz-story-stage")!;
  async function loaded() {
    await act(() => {
      media().dispatchEvent(new Event("load"));
    });
  }
  it("marks only loaded stories as viewed and preserves unviewed segments", async () => {
    await render([post("first"), post("second"), post("third")]);
    expect(localStorage.getItem("whazzonline:views:guest")).toBeNull();
    await loaded();
    const saved = JSON.parse(localStorage.getItem("whazzonline:views:guest")!);
    expect(saved["story:first"]).toBeGreaterThan(Date.now());
    expect(saved["story:second"]).toBeUndefined();
    expect(saved["story:third"]).toBeUndefined();
    await act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    });
    expect(
      JSON.parse(localStorage.getItem("whazzonline:views:guest")!)[
        "story:second"
      ],
    ).toBeUndefined();
    await loaded();
    expect(
      JSON.parse(localStorage.getItem("whazzonline:views:guest")!)[
        "story:second"
      ],
    ).toBeGreaterThan(Date.now());
  });
  it("does not mark failed media as viewed", async () => {
    await render([post("broken")]);
    await act(() => {
      media().dispatchEvent(new Event("error"));
    });
    expect(localStorage.getItem("whazzonline:views:guest")).toBeNull();
  });
  it.each(["story", "offer"] as const)(
    "resumes at the next unseen %s after closing and lets the user navigate back",
    async (viewKind) => {
      const stories = [post("one"), post("two"), post("three")];
      await render(stories, vi.fn(), viewKind);
      await loaded();
      await act(() => root.render(null));
      await render(stories, vi.fn(), viewKind);
      expect(media().alt).toBe("two");
      await act(() =>
        window.dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowLeft" }),
        ),
      );
      expect(media().alt).toBe("one");
    },
  );
  it("replays a merchant from the beginning when every story has been viewed", async () => {
    const stories = [post("one"), post("two")];
    localStorage.setItem(
      "whazzonline:views:guest",
      JSON.stringify({
        "story:one": Date.now() + 60000,
        "story:two": Date.now() + 60000,
      }),
    );
    await render(stories);
    expect(media().alt).toBe("one");
  });
  it("marks a video only after playback starts", async () => {
    await render([post("clip", "a", "VIDEO")]);
    const clip = host.querySelector("video")!;
    await act(() => clip.dispatchEvent(new Event("loadeddata")));
    expect(localStorage.getItem("whazzonline:views:guest")).toBeNull();
    await act(() => clip.dispatchEvent(new Event("playing")));
    expect(
      JSON.parse(localStorage.getItem("whazzonline:views:guest")!)[
        "story:clip"
      ],
    ).toBeGreaterThan(Date.now());
  });
  async function pointer(
    type: "pointerdown" | "pointerup",
    x: number,
    y = 100,
  ) {
    const element = stage();
    element.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      right: 360,
      bottom: 800,
      width: 360,
      height: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    await act(() => {
      element.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          button: 0,
          clientX: x,
          clientY: y,
        }),
      );
    });
  }
  it("automatically advances through the complete queue and closes only after the final story", async () => {
    const close = await render([post("a1"), post("a2"), post("b1", "b")]);
    for (const id of ["a1", "a2", "b1"]) {
      expect(media().alt).toBe(id);
      await loaded();
      if (id !== "b1") expect(close).not.toHaveBeenCalled();
      await act(() => {
        vi.advanceTimersByTime(STORY_IMAGE_DURATION);
      });
    }
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("supports taps on both sides, swipes, and hold-to-pause without dismissing the viewer", async () => {
    const close = await render([post("a1"), post("a2"), post("b1", "b")]);
    await pointer("pointerdown", 250);
    await pointer("pointerup", 250);
    expect(media().alt).toBe("a2");
    await pointer("pointerdown", 40);
    await pointer("pointerup", 40);
    expect(media().alt).toBe("a1");
    await pointer("pointerdown", 260);
    await pointer("pointerup", 130);
    expect(media().alt).toBe("a2");
    await loaded();
    await pointer("pointerdown", 200);
    await act(() => {
      vi.advanceTimersByTime(STORY_IMAGE_DURATION * 2);
    });
    expect(media().alt).toBe("a2");
    await pointer("pointerup", 200);
    expect(media().alt).toBe("a2");
    await act(() => {
      vi.advanceTimersByTime(STORY_IMAGE_DURATION);
    });
    expect(media().alt).toBe("b1");
    expect(close).not.toHaveBeenCalled();
  });
  it("ignores stale media events and feed refreshes while playing", async () => {
    const stories = [post("video", "a", "VIDEO"), post("a2"), post("b1", "b")],
      close = await render(stories);
    const oldVideo = host.querySelector("video")!;
    await act(() => {
      oldVideo.dispatchEvent(new Event("ended"));
    });
    expect(media().alt).toBe("a2");
    await act(() => {
      oldVideo.dispatchEvent(new Event("ended"));
    });
    await render(stories.slice(1), close);
    expect(media().alt).toBe("a2");
    await loaded();
    await act(() => {
      vi.advanceTimersByTime(STORY_IMAGE_DURATION);
    });
    expect(media().alt).toBe("b1");
    expect(close).not.toHaveBeenCalled();
  });
  it("does not close from a media click retargeted to the dialog", async () => {
    const close = await render([post("a1"), post("a2")]);
    await pointer("pointerdown", 200);
    await pointer("pointerup", 200);
    await act(() => {
      host
        .querySelector("dialog")!
        .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(close).not.toHaveBeenCalled();
  });
});
