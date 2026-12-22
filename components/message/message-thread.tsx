import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";

import UserAvatar from "../shared/user-avatar";
import LocalTime from "./local-time";
import { sendMessage } from "@/app/message/actions";
import type { Thread } from "@/lib/messages";

interface Me {
  id: string;
  name: string;
  avatar: string | null;
}

export default function MessageThread({
  me,
  thread,
}: {
  me: Me;
  thread: Thread;
}) {
  const { other, messages } = thread;
  const roleLabel = other.role.charAt(0) + other.role.slice(1).toLowerCase();

  return (
    <>
      <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
        <Link
          href="/message"
          aria-label="Back to conversations"
          className="rounded-md p-1 text-muted-foreground hover:bg-accent md:hidden"
        >
          <ArrowLeft className="size-5" />
        </Link>

        <UserAvatar name={other.name} src={other.avatar} className="size-11" />

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {other.name}
          </p>
          <p className="text-xs text-muted-foreground">{roleLabel}</p>
        </div>
      </header>

      {/* flex-col-reverse anchors the view to the newest message, so we need no scroll code.
          That's why the messages are rendered newest-first in the DOM. */}
      <div className="flex min-h-0 flex-1 flex-col-reverse gap-4 overflow-y-auto p-4 sm:p-5">
        {messages.length === 0 && (
          <p className="my-auto text-center text-sm text-muted-foreground">
            No messages yet. Say hello 👋
          </p>
        )}

        {[...messages].reverse().map((message) => {
          const mine = message.senderId === me.id;
          const time = (
            <LocalTime
              iso={message.createdAt.toISOString()}
              className="text-[10px] text-muted-foreground"
            />
          );

          return mine ? (
            <div key={message.id} className="flex flex-col items-end gap-1">
              <p className="max-w-[80%] whitespace-pre-wrap rounded-xl bg-muted px-4 py-2.5 text-sm text-foreground [overflow-wrap:anywhere]">
                {message.content}
              </p>
              {time}
            </div>
          ) : (
            <div key={message.id} className="flex items-end gap-3">
              <UserAvatar
                name={other.name}
                src={other.avatar}
                className="size-9"
              />
              <div className="flex min-w-0 max-w-[80%] flex-col items-start gap-1">
                <p className="whitespace-pre-wrap rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-foreground [overflow-wrap:anywhere]">
                  {message.content}
                </p>
                {time}
              </div>
            </div>
          );
        })}
      </div>

      <form
        action={sendMessage.bind(null, other.id)}
        className="flex items-center gap-3 border-t border-border p-3 sm:p-4"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg bg-muted px-3 py-2">
          <UserAvatar name={me.name} src={me.avatar} className="size-7" />
          <input
            name="content"
            required
            maxLength={2000}
            autoComplete="off"
            placeholder="Write a message down here..."
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        <button
          type="submit"
          aria-label="Send message"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-primary transition-colors hover:bg-accent"
        >
          <Send className="size-4" />
        </button>
      </form>
    </>
  );
}