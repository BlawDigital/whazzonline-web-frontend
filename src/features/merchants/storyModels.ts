export type Story = {
  id: string;
  title: string;
  caption: string;
  topic: string;
  mediaUrl: string;
  mediaType: string;
  musicUrl?: string | null;
  createdAt: string;
  expiresAt?: string | null;
  activeStoryCount?: number;
  merchant: { userId: string; storeName: string; logoUrl?: string | null };
};
export const STORY_LIFETIME = 24 * 60 * 60 * 1000;
export const STORY_IMAGE_DURATION = 30000;
export function storyAge(value: string, now = Date.now()) {
  const date = new Date(value),
    today = new Date(now),
    yesterday = new Date(now);
  if (!Number.isFinite(date.getTime())) return "";
  yesterday.setDate(yesterday.getDate() - 1);
  const day =
    date.toDateString() === today.toDateString()
      ? "Today"
      : date.toDateString() === yesterday.toDateString()
        ? "Yesterday"
        : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return `${day}, ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase()}`;
}
export function activeStory(story: Story, now = Date.now()) {
  return (
    (story.expiresAt
      ? Date.parse(story.expiresAt)
      : Date.parse(story.createdAt) + STORY_LIFETIME) > now
  );
}
export function groupStories(stories: Story[]) {
  return Array.from(
    stories
      .reduce((groups, story) => {
        const key = story.merchant.userId;
        const group = groups.get(key) ?? [];
        if (!group.some((item) => item.id === story.id)) group.push(story);
        groups.set(key, group);
        return groups;
      }, new Map<string, Story[]>())
      .values(),
  );
}
