import type { Metadata } from "next";

import { Inbox } from "@/components/chat/inbox";

export const metadata: Metadata = { title: "Chats" };

export default function ChatsPage() {
  return <Inbox />;
}
