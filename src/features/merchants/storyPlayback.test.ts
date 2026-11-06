import { describe, expect, it } from "vitest";
import {
  chronologicalStories,
  storyGesture,
  storyPlaylist,
  firstUnseenStory,
} from "./storyPlayback";
import type { Story } from "./storyModels";
const now = Date.parse("2026-11-02T12:00:00Z");
const post = (id: string, merchant: string, age: number): Story => ({
  id,
  title: id,
  caption: "",
  topic: "UPDATE",
  mediaType: "IMAGE",
  mediaUrl: "photo.png",
  createdAt: new Date(now - age).toISOString(),
  merchant: { userId: merchant, storeName: merchant },
});
describe("WhatsApp-style story playlist", () => {
  const posts = [
    post("a-new", "a", 1000),
    post("b-new", "b", 2000),
    post("a-old", "a", 3000),
    post("expired", "c", 86400001),
  ];
  it("plays all updates from one merchant before continuing to the next merchant", () => {
    expect(storyPlaylist(posts, "a", now)).toMatchObject({
      stories: [{ id: "a-old" }, { id: "a-new" }, { id: "b-new" }],
      initial: 0,
    });
    expect(storyPlaylist(posts, "b", now).initial).toBe(2);
  });
  it("does not duplicate repeated API rows or change the source list", () => {
    expect(
      chronologicalStories([...posts, posts[0]]).map((story) => story.id),
    ).toEqual(["expired", "a-old", "b-new", "a-new"]);
    expect(posts[0].id).toBe("a-new");
  });
  it("resumes only the clicked merchant at their first unseen update, or replays when all are seen", () => {
    const { stories } = storyPlaylist(posts, "a", now);
    expect(firstUnseenStory(stories, 0, (id) => id === "a-old")).toBe(1);
    expect(firstUnseenStory(stories, 0, () => true)).toBe(0);
    expect(firstUnseenStory(stories, 2, () => false)).toBe(2);
    expect(firstUnseenStory(stories, 0, (id) => id.startsWith("a"))).toBe(0);
  });
  it("uses tap sides and horizontal swipes while keeping holds and vertical gestures paused", () => {
    const press = { x: 200, y: 100, at: 0 },
      frame = { left: 0, width: 360 };
    expect(storyGesture(press, { x: 200, y: 100, at: 100 }, frame)).toBe(
      "next",
    );
    expect(
      storyGesture({ ...press, x: 40 }, { x: 40, y: 100, at: 100 }, frame),
    ).toBe("previous");
    expect(storyGesture(press, { x: 100, y: 100, at: 500 }, frame)).toBe(
      "next",
    );
    expect(storyGesture(press, { x: 300, y: 100, at: 500 }, frame)).toBe(
      "previous",
    );
    expect(storyGesture(press, { x: 200, y: 100, at: 1000 }, frame)).toBeNull();
    expect(storyGesture(press, { x: 220, y: 300, at: 100 }, frame)).toBeNull();
  });
});
