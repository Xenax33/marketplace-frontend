import type { Metadata } from "next";
import { Suspense } from "react";

import { ChatSkeleton, ChatView } from "@/components/chat/chat-view";

export const metadata: Metadata = { title: "Chat" };

async function ChatForParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <ChatView conversationId={Number(id)} />;
}

export default function ChatPage({ params }: PageProps<"/chats/[id]">) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6">
      <Suspense fallback={<ChatSkeleton />}>
        <ChatForParams params={params} />
      </Suspense>
    </section>
  );
}
