import { useParams } from "react-router-dom";

import { ChatInput } from "../../components/chat/ChatInput";
import { EmptyState } from "../../components/chat/EmptyState";
import { MessageList } from "../../components/chat/MessageList";
import { ChatLayout } from "../../components/layout/ChatLayout";
import { ChatProvider } from "../../context/ChatContext";
import { useChat } from "../../hooks/useChat";

function ChatArea() {
  const { messages, loadingMessages } = useChat();
  return (
    <ChatLayout>
      {messages.length === 0 && !loadingMessages ? <EmptyState /> : <MessageList />}
      <ChatInput />
    </ChatLayout>
  );
}

export default function ChatPage() {
  const { conversationId } = useParams();
  const parsed = conversationId ? Number(conversationId) : null;
  const activeId = parsed !== null && Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  return (
    <ChatProvider activeId={activeId}>
      <ChatArea />
    </ChatProvider>
  );
}
