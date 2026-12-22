import Link from "next/link";

import UserAvatar from "../shared/user-avatar";
import LocalTime from "./local-time";
import type { Conversation } from "@/lib/messages";

export default function ConversationList({
  conversations,
  activeId,
}: {
  conversations: Conversation[];
  activeId?: string;
}) {
  if (conversations.length === 0) {
    return (
      <p className="p-6 text-center text-sm text-muted-foreground">
        No other staff accounts yet.
      </p>
    );
  }

  return (
    <ul className="space-y-1 p-3">
      {conversations.map((conversation) => {
        const active = conversation.id === activeId;
        const { last } = conversation;

        return (
          <li key={conversation.id}>
            <Link
              href={`/message?with=${conversation.id}`}
              aria-current={active ? "true" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent"
              }`}
            >
              <UserAvatar
                name={conversation.name}
                src={conversation.avatar}
                className="size-11"
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">
                    {conversation.name}
                  </p>
                  {last && (
                    <LocalTime
                      iso={last.createdAt.toISOString()}
                      mode="smart"
                      className={`shrink-0 text-[11px] ${
                        active
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground"
                      }`}
                    />
                  )}
                </div>

                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p
                    className={`truncate text-xs ${
                      active
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {last
                      ? `${last.fromMe ? "You: " : ""}${last.content}`
                      : "No messages yet"}
                  </p>

                  {conversation.unread > 0 && !active && (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                      {conversation.unread}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}