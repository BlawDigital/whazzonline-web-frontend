import { useParams } from "react-router-dom";

import { ChatWorkspace } from "../components/ChatWorkspace";

export default function ChatConversationPage() {
  const { conversationId } = useParams();

  return (
    <ChatWorkspace
      key={conversationId}
      initialConversationId={conversationId}
    />
  );
}
