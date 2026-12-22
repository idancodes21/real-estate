"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { staffRoles } from "@/lib/messages";

export async function sendMessage(receiverId: string, formData: FormData) {
  const me = await requireRole(["ADMIN", "MANAGER"]);

  const content = String(formData.get("content") ?? "").trim();
  if (!content || content.length > 2000) return;

  if (receiverId === me.id) return;

  const receiver = await prisma.user.findFirst({
    where: { id: receiverId, isActive: true, role: { in: staffRoles } },
    select: { id: true },
  });
  if (!receiver) return;

  await prisma.message.create({
    data: { content, senderId: me.id, receiverId },
  });

  revalidatePath("/message");
}