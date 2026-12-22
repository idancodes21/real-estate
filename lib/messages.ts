import { redirect } from "next/navigation";

import { auth } from "@/auth"; 
import { prisma } from "@/lib/prisma";

export const staffRoles: ("ADMIN" | "MANAGER")[] = ["ADMIN", "MANAGER"];

export async function getStaffUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, avatar: true, role: true, isActive: true },
  });

  if (
    !user ||
    !user.isActive ||
    !(staffRoles as string[]).includes(user.role)
  ) {
    redirect("/auth/login");
  }

  return user;
}

export async function getConversations(meId: string) {
  const [contacts, recent, unread] = await Promise.all([
    prisma.user.findMany({
      where: { id: { not: meId }, isActive: true, role: { in: staffRoles } },
      select: { id: true, name: true, avatar: true, role: true },
      orderBy: { name: "asc" },
    }),

    prisma.message.findMany({
      where: { OR: [{ senderId: meId }, { receiverId: meId }] },
      orderBy: { createdAt: "desc" },
      select: {
        content: true,
        createdAt: true,
        senderId: true,
        receiverId: true,
      },
    }),
    prisma.message.groupBy({
      by: ["senderId"],
      where: { receiverId: meId, isRead: false },
      _count: { _all: true },
    }),
  ]);

  const lastByPartner = new Map<
    string,
    { content: string; createdAt: Date; fromMe: boolean }
  >();

  for (const message of recent) {
    const partnerId =
      message.senderId === meId ? message.receiverId : message.senderId;

    if (!lastByPartner.has(partnerId)) {
      lastByPartner.set(partnerId, {
        content: message.content,
        createdAt: message.createdAt,
        fromMe: message.senderId === meId,
      });
    }
  }

  const unreadBySender = new Map(
    unread.map((row) => [row.senderId, row._count._all]),
  );

  return contacts
    .map((contact) => ({
      ...contact,
      last: lastByPartner.get(contact.id) ?? null,
      unread: unreadBySender.get(contact.id) ?? 0,
    }))
    .sort(
      (a, b) =>
        (b.last?.createdAt.getTime() ?? 0) - (a.last?.createdAt.getTime() ?? 0),
    );
}

export type Conversation = Awaited<ReturnType<typeof getConversations>>[number];

export async function getThread(meId: string, otherId: string) {
  const other = await prisma.user.findFirst({
    where: { id: otherId, isActive: true, role: { in: staffRoles } },
    select: { id: true, name: true, avatar: true, role: true },
  });

  if (!other) return null;

  const latest = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: meId, receiverId: otherId },
        { senderId: otherId, receiverId: meId },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, content: true, createdAt: true, senderId: true },
  });

  return { other, messages: latest.reverse() };
}

export type Thread = NonNullable<Awaited<ReturnType<typeof getThread>>>;

export async function markThreadRead(meId: string, otherId: string) {
  await prisma.message.updateMany({
    where: { senderId: otherId, receiverId: meId, isRead: false },
    data: { isRead: true },
  });
}
