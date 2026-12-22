import type { Metadata } from "next";
import { MessageSquare } from "lucide-react";

import AutoRefresh from "@/components/message/auto-refresh";
import ConversationList from "@/components/message/conversation-list";
import MessageThread from "@/components/message/message-thread";
import {
  getConversations,
  getStaffUser,
  getThread,
  markThreadRead,
} from "@/lib/messages";

export const metadata: Metadata = {
  title: "Messages",
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function MessagePage({ searchParams }: PageProps) {
  const me = await getStaffUser();

  const { with: withParam } = await searchParams;
  const requestedId = typeof withParam === "string" ? withParam : undefined;

  if (requestedId) await markThreadRead(me.id, requestedId);

  const [conversations, thread] = await Promise.all([
    getConversations(me.id),
    requestedId ? getThread(me.id, requestedId) : null,
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Messages</h1>

      <section className="grid h-[calc(100dvh-13rem)] min-h-[480px] overflow-hidden rounded-xl bg-card text-card-foreground md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* On phones only one panel shows at a time: the list, or the open thread */}
        <div
          className={`min-h-0 flex-col overflow-y-auto border-border md:flex md:border-r ${
            thread ? "hidden" : "flex"
          }`}
        >
          <ConversationList
            conversations={conversations}
            activeId={thread?.other.id}
          />
        </div>

        <div
          className={`min-h-0 min-w-0 flex-col md:flex ${
            thread ? "flex" : "hidden"
          }`}
        >
          {thread ? (
            <MessageThread me={me} thread={thread} />
          ) : (
            <div className="m-auto flex flex-col items-center gap-3 p-6 text-center text-muted-foreground">
              <MessageSquare className="size-10" />
              <p className="text-sm">Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </section>

      <AutoRefresh />
    </div>
  );
}