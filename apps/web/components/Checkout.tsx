"use client";
import { useState } from "react";
import { request, statusFields } from "@/lib/request";
import { openRazorpayPayment } from "@/lib/razorpay";
import Share from "./Share";
import Link from "next/link";

type Order = {
  orderId: string;
  amount: number;
  currency: string;
  key: string;
  published: boolean;
};
type Proof = { orderId: string; paymentId: string; signature: string };
export default function Checkout({ id }: { id: string }) {
  const [busy, set] = useState(false),
    [message, info] = useState(""),
    [url, published] = useState(""),
    [mock, simulate] = useState<Order>();
  const fail = (reason: string) => {
    info(reason);
    set(false);
  };
  async function verify(proof: Proof) {
    simulate(undefined);
    set(true);
    info("Confirming payment…");
    try {
      const story = await request<{ publicId: string }>(
        "mutation($id:ID!,$orderId:String!,$paymentId:String!,$signature:String!){verifyPayment(id:$id,orderId:$orderId,paymentId:$paymentId,signature:$signature){" +
          statusFields +
          "}}",
        { id, ...proof },
      );
      published(story.publicId);
    } catch {
      fail("Confirmation pending. Check payment again before retrying.");
    }
  }
  async function checkout() {
    set(true);
    info("Checking payment…");
    try {
      const order = await request<Order>(
        "mutation($id:ID!){createOrder(id:$id){orderId amount currency key published}}",
        { id },
      );
      if (order.published) {
        const result = await request<{ publicId: string }>(
          "query($id:ID!){myStory(id:$id){publicId}}",
          { id },
        );
        published(result.publicId);
        return;
      }
      info("");
      if (order.key === "sandbox") {
        simulate(order);
        return;
      }
      await openRazorpayPayment(
        { ...order, id, description: "Publish one StoryShare gift" },
        verify,
        () => fail("Payment cancelled or unavailable. Your draft is saved."),
      );
    } catch {
      fail(
        "Checkout unavailable or pending. Check your connection and try again.",
      );
    }
  }
  if (url)
    return (
      <>
        <h2>
          Ready to <em>share.</em>
        </h2>
        <Share id={url} />
        <Link href="/stories">My stories →</Link>
      </>
    );
  return (
    <>
      <h2>
        ₹29 <em>once</em>
      </h2>
      <p>
        Your draft is saved. Starting checkout locks edits. Only confirmed
        payments unlock the link.
      </p>
      {mock ? (
        <div className="stack">
          <p>Payment simulation · No money will be charged.</p>
          <button
            className="btn"
            onClick={() =>
              verify({
                orderId: mock.orderId,
                paymentId: "pay_" + mock.orderId,
                signature: "simulate",
              })
            }
          >
            Simulate success
          </button>
          <button
            onClick={() => {
              simulate(undefined);
              fail("Payment cancelled. Your draft is saved.");
            }}
          >
            Cancel payment
          </button>
        </div>
      ) : (
        <button className="btn" disabled={busy} onClick={checkout}>
          {busy
            ? "Please wait…"
            : message
              ? "Check payment and retry"
              : "Publish for ₹29"}
        </button>
      )}
      <p role="status">{message}</p>
    </>
  );
}
