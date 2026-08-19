import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";
import { broadcastChatEvent } from "@/lib/supabaseAdmin";

export async function PATCH(req: NextRequest, { params }: { params: { messageId: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const message = await prisma.message.findUnique({ where: { id: params.messageId } });
  if (!message) {
    return NextResponse.json({ success: false, message: "الرسالة غير موجودة" }, { status: 404 });
  }
  if (message.senderId !== userId) {
    return NextResponse.json({ success: false, message: "لا يمكنك تعديل رسالة غير رسالتك" }, { status: 403 });
  }
  if (message.deletedAt) {
    return NextResponse.json({ success: false, message: "الرسالة محذوفة" }, { status: 400 });
  }
  if (message.type !== "text") {
    return NextResponse.json({ success: false, message: "لا يمكن تعديل رسائل الصور أو الصوت" }, { status: 400 });
  }

  const { body } = await req.json();
  if (!body || !body.trim()) {
    return NextResponse.json({ success: false, message: "الرسالة فارغة" }, { status: 400 });
  }

  const updated = await prisma.message.update({
    where: { id: params.messageId },
    data: { body: body.trim(), editedAt: new Date() },
  });

  broadcastChatEvent(message.conversationId, "message-edited", { id: params.messageId, body: updated.body });

  return NextResponse.json({ success: true, body: updated.body, editedAt: updated.editedAt });
}

export async function DELETE(req: NextRequest, { params }: { params: { messageId: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const message = await prisma.message.findUnique({ where: { id: params.messageId } });
  if (!message) {
    return NextResponse.json({ success: false, message: "الرسالة غير موجودة" }, { status: 404 });
  }

  const conversation = await prisma.conversation.findUnique({ where: { id: message.conversationId } });
  if (!conversation || (conversation.buyerId !== userId && conversation.sellerId !== userId)) {
    return NextResponse.json({ success: false, message: "لا تملك صلاحية بهذه المحادثة" }, { status: 403 });
  }

  const scope = req.nextUrl.searchParams.get("scope") === "me" ? "me" : "everyone";

  if (scope === "me") {
    if (!message.hiddenForUserIds.includes(userId)) {
      await prisma.message.update({
        where: { id: params.messageId },
        data: { hiddenForUserIds: { push: userId } },
      });
    }
    return NextResponse.json({ success: true, scope: "me" });
  }

  if (message.senderId !== userId) {
    return NextResponse.json({ success: false, message: "لا يمكنك حذف رسالة غير رسالتك لدى الجميع" }, { status: 403 });
  }

  await prisma.message.update({
    where: { id: params.messageId },
    data: { deletedAt: new Date(), body: "", attachmentUrl: null },
  });

  broadcastChatEvent(message.conversationId, "message-deleted", { id: params.messageId });

  return NextResponse.json({ success: true, scope: "everyone" });
}
