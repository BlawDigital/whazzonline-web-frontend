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
  merchant: { userId: string; storeName: string };
};
export const STORY_LIFETIME = 24 * 60 * 60 * 1000;
export const STORY_IMAGE_DURATION = 30000;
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
