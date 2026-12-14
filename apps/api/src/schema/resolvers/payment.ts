import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { Context } from "../../context.js";
import Proposal from "../../models/Proposal.js";
import { invalid } from "../validators.js";
import { mine, privateView, unavailable } from "./proposal.js";

const price = { amount: 2900, currency: "INR" };
type Payment = {
  id: string;
  order_id: string | null;
  amount: string | number;
  currency: string;
  status: string;
  captured?: boolean;
  amount_refunded?: number | string | null;
};
type Receipt = {
  id: string;
  orderId: string;
  paymentId: string;
  signature: string;
};

function gateway() {
  if (process.env.STORY_SANDBOX === "1") {
    // A misconfigured simulation must never fall through to a real order.
    if (
      process.env.NODE_ENV !== "development" ||
      !/^mongodb:\/\/127\.0\.0\.1:27017\/storyshare_v2_(test|dev)$/.test(
        process.env.MONGO_URI || "",
      )
    )
      throw invalid("Local checkout is unavailable.");
    return { key: "sandbox", client: null };
  }
  const key = process.env.RAZORPAY_KEY_ID,
    secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key || !/^rzp_(test|live)_\S+$/.test(key) || !secret?.trim())
    throw invalid("Checkout is unavailable. Your draft is saved.");
  return { key, client: new Razorpay({ key_id: key, key_secret: secret }) };
}
export function checkSignature(receipt: Receipt, secret: string) {
  const { orderId, paymentId, signature } = receipt;
  const expected = createHmac("sha256", secret)
    .update(orderId + "|" + paymentId)
    .digest();
  if (
    !/^[a-f0-9]{64}$/.test(signature) ||
    !timingSafeEqual(expected, Buffer.from(signature, "hex"))
  )
    throw invalid("Invalid payment signature.");
}
export function checkCapture(
  payment: Payment,
  orderId: string,
  paymentId: string,
) {
  if (
    payment.id !== paymentId ||
    payment.order_id !== orderId ||
    payment.status !== "captured" ||
    !payment.captured ||
    Number(payment.amount) !== price.amount ||
    payment.currency !== price.currency ||
    Number(payment.amount_refunded ?? 0) !== 0
  )
    throw invalid("Payment has not been confirmed. Check again before paying.");
}
// Atomic compare-and-set keeps the receipt and entitlement together even on standalone MongoDB.
async function publish(
  id: string,
  ctx: Context,
  key: string,
  orderId: string,
  payment: Payment,
  paymentId: string,
) {
  checkCapture(payment, orderId, paymentId);
  return privateView(
    await Proposal.findOneAndUpdate(
      {
        ...mine(id, ctx),
        "checkout.key": key,
        "checkout.orderId": orderId,
        $or: [{ shareUnlocked: false }, { "checkout.paymentId": paymentId }],
      },
      { $set: { shareUnlocked: true, "checkout.paymentId": paymentId } },
      { returnDocument: "after" },
    ),
  );
}
export const PaymentMutations = {
  async createOrder(_: unknown, { id }: { id: string }, ctx: Context) {
    const filter = mine(id, ctx);
    let story = await Proposal.findOne(filter);
    if (!story) throw unavailable();
    const { key, client } = gateway();
    if (!story.checkout?.orderId) {
      const orderId = client
        ? (
            await client.orders.create({
              ...price,
              receipt: id,
              notes: { story: id },
            })
          ).id
        : "mock_" + randomUUID();
      // Only the winner of simultaneous initial requests is ever returned to checkout.
      await Proposal.updateOne(
        {
          ...filter,
          shareUnlocked: false,
          "checkout.orderId": { $exists: false },
        },
        { $set: { checkout: { orderId, key } } },
      );
      story = await Proposal.findOne(filter);
    }
    if (!story || story.checkout?.key !== key) throw unavailable();
    const { orderId } = story.checkout;
    let published = story.shareUnlocked;
    if (client && !published) {
      const list = await client.orders.fetchPayments(orderId);
      const paid = list.items.find((p) => p.status === "captured");
      if (paid)
        published = (await publish(id, ctx, key, orderId, paid, paid.id))
          .shareUnlocked;
      else if (
        list.items.some(
          (p) => p.status === "authorized" || p.status === "created",
        )
      )
        throw invalid("Payment pending. Check again later.");
    }
    return { key, ...price, orderId, published };
  },
  async verifyPayment(_: unknown, args: Receipt, ctx: Context) {
    const { id, orderId, paymentId, signature } = args;
    const { key, client } = gateway();
    if (
      !/^[a-zA-Z0-9_-]{5,100}$/.test(paymentId) ||
      !(await Proposal.exists({
        ...mine(id, ctx),
        "checkout.orderId": orderId,
        "checkout.key": key,
      }))
    )
      throw unavailable();
    if (!client) {
      if (signature !== "simulate" || paymentId !== "pay_" + orderId)
        throw invalid("Simulation declined.");
      return publish(
        id,
        ctx,
        key,
        orderId,
        {
          ...price,
          id: paymentId,
          order_id: orderId,
          captured: true,
          status: "captured",
        },
        paymentId,
      );
    }
    checkSignature(args, process.env.RAZORPAY_KEY_SECRET!);
    return publish(
      id,
      ctx,
      key,
      orderId,
      await client.payments.fetch(paymentId),
      paymentId,
    );
  },
};
