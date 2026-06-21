import { notFound } from "next/navigation";
import {
  getConversationContext,
  getMessagesWithUrls,
} from "@/lib/queries";
import { ChatPanel } from "@/components/chat/ChatPanel";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const context = await getConversationContext(id);
  if (!context) notFound();

  const messages = await getMessagesWithUrls(id);

  return (
    <ChatPanel
      key={id}
      conversationId={id}
      currentUserId={context.currentUserId}
      peer={context.peer}
      initialMessages={messages}
    />
  );
}
