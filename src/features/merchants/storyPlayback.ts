import { activeStory, groupStories, type Story } from "./storyModels";

export function firstUnseenStory(
  stories: Story[],
  initial: number,
  isViewed: (id: string) => boolean,
) {
  const start = Math.max(0, Math.min(initial, stories.length - 1));
  const merchantId = stories[start]?.merchant.userId;
  const unseen = stories.findIndex(
    (story) => story.merchant.userId === merchantId && !isViewed(story.id),
  );
  return unseen >= 0 ? unseen : start;
}

export function chronologicalStories(stories: Story[]) {
  return [...new Map(stories.map((story) => [story.id, story])).values()].sort(
    (a, b) =>
      Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

export function storyPlaylist(
  stories: Story[],
  merchantId: string,
  now = Date.now(),
) {
  const playlist = groupStories(
    stories.filter((story) => activeStory(story, now)),
  ).flatMap(chronologicalStories);
  return {
    stories: playlist,
    initial: Math.max(
      0,
      playlist.findIndex((story) => story.merchant.userId === merchantId),
    ),
  };
}

export function storyGesture(
  press: { x: number; y: number; at: number },
  release: { x: number; y: number; at: number },
  frame: { left: number; width: number },
): "next" | "previous" | null {
  const dx = release.x - press.x,
    dy = release.y - press.y;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy))
    return dx < 0 ? "next" : "previous";
  if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && release.at - press.at < 250)
    return release.x - frame.left < frame.width * 0.35 ? "previous" : "next";
  return null;
}
