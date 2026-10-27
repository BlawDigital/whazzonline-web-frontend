import { describe, expect, it } from "vitest";
import {
  activeStory,
  groupStories,
  storyAge,
  STORY_IMAGE_DURATION,
  type Story,
} from "./storyModels";
const now = Date.parse("2026-10-21T12:00:00Z");
const story = (id: string, merchant = "shop", age = 0): Story => ({
  id,
  createdAt: new Date(now - age).toISOString(),
  title: id,
  caption: "",
  topic: "UPDATE",
  mediaType: "IMAGE",
  mediaUrl: "https://example.test/photo.jpg",
  merchant: { userId: merchant, storeName: merchant },
});
describe("Whazz Story lifecycle", () => {
  it("labels today and yesterday with a twelve-hour time", () => {
    const today = new Date(2026, 9, 26, 14, 34),
      yesterday = new Date(2026, 9, 25, 14, 34);
    expect(storyAge(today.toISOString(), today.getTime())).toBe(
      "Today, 2:34 pm",
    );
    expect(storyAge(yesterday.toISOString(), today.getTime())).toBe(
      "Yesterday, 2:34 pm",
    );
    expect(storyAge("invalid", today.getTime())).toBe("");
  });
  it("expires precisely 24 hours after creation", () => {
    expect(activeStory(story("fresh", "shop", 86399999), now)).toBe(true);
    expect(activeStory(story("expired", "shop", 86400000), now)).toBe(false);
  });
  it("groups twelve updates into one merchant with twelve distinct segments", () => {
    const items = Array.from({ length: 12 }, (_, i) => story(String(i)));
    const groups = groupStories([
      ...items,
      items[0],
      story("other", "other-shop"),
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0]).toHaveLength(12);
  });
  it("uses thirty seconds for images", () =>
    expect(STORY_IMAGE_DURATION).toBe(30000));
});
