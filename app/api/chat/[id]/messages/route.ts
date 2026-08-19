import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";
import { sendExpoPush } from "@/lib/expoPush";
import { broadcastChatEvent } from "@/lib/supabaseAdmin";

async function getAuthorizedConversation(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      listing: { select: { id: true, title: true } },
      shop: { select: { id: true, name: true } },
      buyer: { select: { id: true, name: true, photo: true } },
      seller: { select: { id: true, name: true, photo: true } },
    },
  });
  if (!conversation) return null;
  if (conversation.buyerId !== userId && conversation.sellerId !== userId) return null;
  return conversation;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const conversation = await getAuthorizedConversation(params.id, userId);
  if (!conversation) {
    return NextResponse.json({ success: false, message: "المحادثة غير موجودة" }, { status: 404 });
  }

  // Mark incoming messages as read now that the recipient is viewing them.
  const { count: markedReadCount } = await prisma.message.updateMany({
    where: { conversationId: params.id, senderId: { not: userId }, read: false },
    data: { read: true },
  });
  if (markedReadCount > 0) {
    broadcastChatEvent(params.id, "read", { readBy: userId });
  }

  const messages = await prisma.message.findMany({
    where: { conversationId: params.id, NOT: { hiddenForUserIds: { has: userId } } },
    orderBy: { createdAt: "asc" },
    take: 200,
  });

  const otherUser = conversation.buyerId === userId ? conversation.seller : conversation.buyer;
  const isBuyer = conversation.buyerId === userId;
  const iBlockedThem = isBuyer ? conversation.blockedByBuyer : conversation.blockedBySeller;
  const theyBlockedMe = isBuyer ? conversation.blockedBySeller : conversation.blockedByBuyer;
  const isMuted = isBuyer ? conversation.mutedByBuyer : conversation.mutedBySeller;

  return NextResponse.json({
    success: true,
    otherUserName: otherUser.name,
    otherUserPhoto: otherUser.photo,
    // Once either side is deleted, listingId/shopId go null via onDelete:
    // SetNull — at that point we can no longer tell which one it used to be,
    // so the message stays generic instead of confidently guessing "listing".
    listingTitle: conversation.listing?.title ?? (conversation.listingId || conversation.shopId ? null : "إعلان أو محل محذوف"),
    listingId: conversation.listingId,
    shopId: conversation.shopId,
    shopName: conversation.shop?.name ?? null,
    iBlockedThem,
    theyBlockedMe,
    isMuted,
    messages: messages.map((m) => ({
      id: m.id,
      body: m.deletedAt ? "" : m.body,
      type: m.type,
      attachmentUrl: m.deletedAt ? null : m.attachmentUrl,
      senderId: m.senderId,
      mine: m.senderId === userId,
      read: m.read,
      deleted: !!m.deletedAt,
      edited: !!m.editedAt,
      createdAt: m.createdAt,
    })),
  });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const conversation = await getAuthorizedConversation(params.id, userId);
  if (!conversation) {
    return NextResponse.json({ success: false, message: "المحادثة غير موجودة" }, { status: 404 });
  }
  if (conversation.blockedByBuyer || conversation.blockedBySeller) {
    return NextResponse.json({ success: false, message: "لا يمكن إرسال رسائل بهذه المحادثة" }, { status: 403 });
  }

  const { body, type, attachmentUrl } = await req.json();
  const messageType = type === "image" || type === "audio" ? type : "text";

  if (messageType === "text") {
    if (!body || !body.trim()) {
      return NextResponse.json({ success: false, message: "الرسالة فارغة" }, { status: 400 });
    }
    if (body.length > 2000) {
      return NextResponse.json({ success: false, message: "الرسالة طويلة جداً" }, { status: 400 });
    }
  } else if (!attachmentUrl) {
    return NextResponse.json({ success: false, message: "المرفق مفقود" }, { status: 400 });
  }

  const [message, sender] = await Promise.all([
    prisma.$transaction([
      prisma.message.create({
        data: {
          conversationId: params.id,
          senderId: userId,
          body: (body ?? "").trim(),
          type: messageType,
          attachmentUrl: attachmentUrl || null,
        },
      }),
      prisma.conversation.update({ where: { id: params.id }, data: { updatedAt: new Date() } }),
    ]).then(([m]) => m),
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
  ]);

  // Notify the other participant — best-effort, never blocks the response.
  const recipient = conversation.buyerId === userId ? conversation.seller : conversation.buyer;
  const recipientMuted = conversation.buyerId === userId ? conversation.mutedBySeller : conversation.mutedByBuyer;
  if (!recipientMuted) {
    prisma.user.findUnique({ where: { id: recipient.id }, select: { pushToken: true } }).then((r) => {
      if (!r?.pushToken) return;
      const preview = messageType === "image" ? "📷 صورة" : messageType === "audio" ? "🎤 رسالة صوتية" : message.body;
      sendExpoPush(r.pushToken, sender?.name ?? "رسالة جديدة", preview, { conversationId: params.id });
    });
  }

  // Push the new message live to anyone currently subscribed to this
  // conversation — this is what makes delivery instant instead of waiting
  // for the next poll. senderId is included so each client can compute its
  // own "mine" flag; conversationId lets a subscriber ignore stray events.
  broadcastChatEvent(params.id, "new-message", {
    id: message.id,
    body: message.body,
    type: message.type,
    attachmentUrl: message.attachmentUrl,
    senderId: message.senderId,
    read: false,
    deleted: false,
    edited: false,
    createdAt: message.createdAt,
  });

  return NextResponse.json({
    success: true,
    message: {
      id: message.id,
      body: message.body,
      type: message.type,
      attachmentUrl: message.attachmentUrl,
      mine: true,
      createdAt: message.createdAt,
    },
  });
}
