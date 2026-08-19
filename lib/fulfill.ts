import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";
import { PLANS, SINGLE_LISTING_PRICE_OMR } from "@/lib/constants";

export async function fulfillPendingPayment(pendingId: string) {
  const pending = await prisma.pendingPayment.findUnique({ where: { id: pendingId } });
  if (!pending) return { success: false, message: "العملية غير موجودة" };
  if (pending.status === "fulfilled") return { success: true, alreadyFulfilled: true };

  const payload = JSON.parse(pending.payload);

  if (pending.kind === "single_listing") {
    const credit = await prisma.listingCredit.create({ data: { userId: payload.userId } });
    await prisma.pendingPayment.update({ where: { id: pendingId }, data: { status: "fulfilled" } });
    return { success: true, kind: "single_listing", creditId: credit.id, redirect: "/post" };
  }

  if (pending.kind === "shop_subscription") {
    const interval: "monthly" | "yearly" = payload.interval === "yearly" ? "yearly" : "monthly";
    const days = interval === "yearly" ? 365 : 30;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    await prisma.user.update({ where: { id: payload.userId }, data: { shopSubscriptionExpiresAt: expiresAt } });
    await prisma.pendingPayment.update({ where: { id: pendingId }, data: { status: "fulfilled" } });
    return { success: true, kind: "shop_subscription", redirect: "/shop/edit" };
  }

  if (pending.kind !== "subscription") return { success: false, message: "نوع عملية غير مدعوم" };

  const plan = PLANS.find((p) => p.id === payload.planId);
  const interval: "monthly" | "yearly" = payload.interval === "yearly" ? "yearly" : "monthly";
  const days = interval === "yearly" ? 365 : 30;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  const subscriber = await prisma.subscriber.create({
    data: {
      name: user?.name || "",
      phone: "",
      planId: payload.planId,
      interval,
      active: true,
      expiresAt,
      userId: payload.userId,
    },
  });
  await prisma.pendingPayment.update({ where: { id: pendingId }, data: { status: "fulfilled" } });

  if (user?.email && plan) {
    const quotaLine = plan.adLimit === null ? "إعلانات غير محدودة" : `${plan.adLimit} إعلانًا`;
    sendMail({
      to: user.email,
      subject: `تفعيل اشتراك ${plan.name} - شامل`,
      html: `<div dir="rtl" style="font-family:sans-serif"><h2>تم تفعيل اشتراكك ✅</h2><p>الباقة: ${plan.name} (${interval === "yearly" ? "سنوي" : "شهري"})</p><p>الحصة: ${quotaLine}، كل إعلان يبقى منشورًا ${plan.listingLifetimeDays} يومًا</p><p>ساري حتى: ${expiresAt.toLocaleDateString("ar")}</p></div>`,
    }).catch((err) => console.error("[mail] subscription confirmation failed:", err));
  }

  return { success: true, kind: "subscription", subscriberId: subscriber.id, redirect: "/post" };
}
