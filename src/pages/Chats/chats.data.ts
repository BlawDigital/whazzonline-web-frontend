export interface ChatMessage {
  id: string;
  text: string;
  time: string;
  sender: "me" | "them";
}

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  preview: string;
  time: string;
  unread: number;
  favorite: boolean;
  isVendor?: boolean;
  messages: ChatMessage[];
}

export const chats: Chat[] = [
  {
    id: "oden-store",
    name: "Oden Store",
    avatar:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
    preview: "New offer available, kindly...",
    time: "10:23 AM",
    unread: 0,
    favorite: true,
    isVendor: true,
    messages: [
      {
        id: "1",
        text: "New offer available, kindly check it out.",
        time: "10:23 AM",
        sender: "them",
      },
    ],
  },
  {
    id: "mac-oneil",
    name: "Mac Oneil",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
    preview: "Hi Kate",
    time: "10:23 AM",
    unread: 3,
    favorite: false,
    messages: [
      {
        id: "1",
        text: "Hi Kate",
        time: "10:23 AM",
        sender: "them",
      },
    ],
  },
  {
    id: "sellar-1",
    name: "Sellar",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
    preview: "New stock should be in les...",
    time: "10:23 AM",
    unread: 3,
    favorite: true,
    messages: [
      {
        id: "1",
        text: "New stock should be in less than two weeks.",
        time: "10:23 AM",
        sender: "them",
      },
      {
        id: "2",
        text: "Is this product available at the moment or would it be available on request?",
        time: "9:32 AM",
        sender: "me",
      },
    ],
  },
  {
    id: "adbix",
    name: "Adbix",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    preview: "It’s available at the moment",
    time: "10:23 AM",
    unread: 0,
    favorite: false,
    messages: [
      {
        id: "1",
        text: "It’s available at the moment.",
        time: "10:23 AM",
        sender: "them",
      },
      {
        id: "2",
        text: "The outfits are pretty cool.",
        time: "9:32 AM",
        sender: "me",
      },
    ],
  },
];