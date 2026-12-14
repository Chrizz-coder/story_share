import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import { randomUUID, randomBytes, createHmac } from "node:crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import { graphql } from "graphql";
import Proposal from "../src/models/Proposal.js";
import schema from "../src/schema/index.js";
import {
  checkCapture,
  checkSignature,
} from "../src/schema/resolvers/payment.js";
import { createContext } from "../src/context.js";
import { validateStory } from "../src/schema/validators.js";

import fixture from "../../../tests/fixture.cjs";
const { shareUnlocked: _legacyFlag, ...fields } = fixture;
const input = { ...fields, photos: [] };
before(async () => {
  process.env.NODE_ENV = "development";
  process.env.MONGO_URI = "mongodb://127.0.0.1:27017/storyshare_v2_test";
  process.env.STORY_SANDBOX = "1";
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "storyshare_test_" + randomUUID(),
  });
  await Proposal.init();
});
after(async () => {
  if (mongoose.connection.name?.startsWith("storyshare_test_"))
    await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
async function query(
  source: string,
  variableValues = {},
  owner = "alice",
  reject = false,
) {
  const result = await graphql({
    source,
    schema,
    variableValues,
    contextValue: { owner },
  });
  if (reject) assert.ok(result.errors?.length, source);
  else assert.ifError(result.errors?.[0]);
  return result.data as any;
}
const create =
  "mutation($input:ProposalInput!){saveStory(input:$input){id publicId}}";
test("legacy links, age, nickname and acceptance survive", async () => {
  for (const shareUnlocked of [false, true]) {
    const legacy = await Proposal.create({
      ...fixture,
      shareUnlocked,
      accepted: true,
    });
    const { story, getProposal } = await query(
      `{story(id:"${legacy.id}"){nickname age} getProposal(id:"${legacy.id}"){accepted shareUnlocked}}`,
      {},
      "",
    );
    assert.equal(story.nickname, "Moon");
    assert.equal(story.age, 25);
    assert.equal(getProposal.accepted, true);
    assert.equal(getProposal.shareUnlocked, shareUnlocked);
  }
});
test("owner, public and payment boundaries", async () => {
  await query(create, { input }, "", true);
  const {
    saveStory: { id, publicId },
  } = await query(create, { input });
  assert.equal(publicId, null);
  const other = (await query(create, { input })).saveStory.id;
  const secret = (await Proposal.findById(id)).publicId;
  for (const field of ["story", "getProposal", "myStory"])
    await query(`{${field}(id:"${id}"){template}}`, {}, "bob", true);
  await query(`{story(id:"${secret}"){template}}`, {}, "", true);
  await query(`mutation{deleteDraft(id:"${id}")}`, {}, "bob", true);
  const start = `mutation{createOrder(id:"${id}"){orderId amount}}`;
  await query(start, {}, "bob", true);
  await query(start.replace("id:", "amount:1,id:"), {}, "alice", true);
  const {
    createOrder: { orderId, amount },
  } = await query(start);
  assert.equal(amount, 2900);
  assert.equal((await query(start)).createOrder.orderId, orderId);
  await query(`mutation{deleteDraft(id:"${id}")}`, {}, "alice", true);
  const pay = `mutation{verifyPayment(id:"${id}",orderId:"${orderId}",paymentId:"pay_${orderId}",signature:"simulate"){publicId}}`;
  await query(pay, {}, "bob", true);
  await query(pay.replace(id, other), {}, "alice", true);
  await query(pay.replace("simulate", "wrong"), {}, "alice", true);
  assert.equal((await Proposal.findById(id)).shareUnlocked, false);
  for (let n = 0; n < 2; n++)
    assert.equal((await query(pay)).verifyPayment.publicId, secret);
  await query(`{story(id:"${secret}"){age nickname}}`, {}, "");
  await query(`{story(id:"${secret}"){response}}`, {}, "", true);
  const view = `mutation{recordView(id:"${secret}",visit:"${randomUUID()}")}`;
  await Promise.all([query(view), query(view)]);
  assert.equal((await Proposal.findById(id)).viewCount, 1);
  await query(
    `mutation{respond(id:"${secret}",yes:true,replyId:"${randomBytes(16).toString("hex")}")}`,
    {},
    "",
    true,
  );
});
test("rejects unsigned identity, invalid uploads and fields", async () => {
  process.env.STORY_PROXY_SECRET = randomUUID();
  assert.deepEqual(
    await createContext({ req: { get: () => "alice" } as any }),
    {},
  );
  for (const item of [
    { template: "fake" },
    { age: 0 },
    { photos: [{ src: "data:image/jpeg;base64,AAAA", caption: "" }] },
  ])
    await assert.rejects(validateStory({ ...input, ...item }));
});
test("provider capture and HMAC checks", () => {
  const pay = {
    id: "pay",
    order_id: "order",
    amount: 2900,
    currency: "INR",
    captured: true,
    status: "captured",
  };
  checkCapture(pay, "order", "pay");
  for (const change of [
    { amount: 1 },
    { status: "authorized" },
    { captured: false },
    { currency: "USD" },
    { amount_refunded: 1 },
    { order_id: "other" },
    { id: "wrong" },
  ])
    assert.throws(() => checkCapture({ ...pay, ...change }, "order", "pay"));
  const secret = randomUUID();
  const signed = {
    id: "1",
    orderId: "order",
    paymentId: "pay",
    signature: createHmac("sha256", secret).update("order|pay").digest("hex"),
  };
  checkSignature(signed, secret);
  assert.throws(() =>
    checkSignature({ ...signed, paymentId: "other" }, secret),
  );
});
test("film requires one to six bounded photos", async () => {
  const sharp = (await import("sharp")).default;
  const src =
    "data:image/jpeg;base64," +
    (
      await sharp({
        create: { width: 2, height: 2, channels: 3, background: "red" },
      })
        .jpeg()
        .toBuffer()
    ).toString("base64");
  const film = { ...input, template: "memory" };
  const photos = Array.from({ length: 6 }, (_, i) => ({
    src,
    caption: String(i),
  }));
  await assert.rejects(validateStory(film));
  await assert.rejects(
    validateStory({ ...film, photos: [...photos, ...photos] }),
  );
  await assert.rejects(validateStory({ ...input, photos }));
  assert.equal((await validateStory({ ...film, photos })).photos.length, 6);
});
test("event requires a real wall time and appreciation never requests an answer", async () => {
  const event = {
    ...input,
    template: "invitation",
    venue: "Hall",
    eventTitle: "Jazz",
  };
  await assert.rejects(
    validateStory({ ...event, eventTime: "2027-02-31T10:20" }),
  );
  assert.ok(
    (await validateStory({ ...event, eventTime: "2027-02-28T10:20" })).question,
  );
  assert.equal(
    (await validateStory({ ...input, template: "thanks", question: "RSVP" }))
      .question,
    null,
  );
});

test("checkout races, one response per link, no editing after checkout", async () => {
  const storyInput = {
    ...input,
    template: "romantic",
    question: "Would you like to join me?",
  };
  const {
    saveStory: { id },
  } = await query(create, { input: storyInput });
  const start = 'mutation{createOrder(id:"' + id + '"){orderId}}';
  const result = await Promise.all([query(start), query(start)]);
  const orderId = result[0].createOrder.orderId;
  assert.equal(result[1].createOrder.orderId, orderId);
  await query(
    'mutation($input:ProposalInput!){saveStory(id:"' +
      id +
      '",input:$input){id}}',
    { input: storyInput },
    "alice",
    true,
  );
  const proof =
    'mutation{verifyPayment(id:"' +
    id +
    '",orderId:"' +
    orderId +
    '",paymentId:"pay_' +
    orderId +
    '",signature:"simulate"){publicId}}';
  const published = await Promise.all([query(proof), query(proof)]);
  const token = published[0].verifyPayment.publicId;
  assert.equal(published[1].verifyPayment.publicId, token);
  const replyId = randomBytes(16).toString("hex");
  const no = `mutation{respond(id:"${token}",yes:false,replyId:"${replyId}")}`;
  await query(no.replace(replyId, "invalid"), {}, "", true);
  await query(no, {}, "");
  await query(no, {}, "");
  await query(no.replace("false", "true"), {}, "", true);
  const other = no.replace(replyId, randomBytes(16).toString("hex"));
  for (const source of [other, other.replace("false", "true")]) {
    const result = await graphql({ schema, source, contextValue: {} });
    assert.equal(
      result.errors?.[0].message,
      "This link already has an answer or is unavailable.",
    );
  }
  assert.equal((await Proposal.findById(id)).replyId, undefined);
  assert.equal((await Proposal.findById(id)).response, "declined");
});
test("proxy proof is tied to the body and expires", async () => {
  const owner = "test-creator";
  const secret = (process.env.STORY_PROXY_SECRET = randomUUID());
  const body = { query: "{hello}" };
  function makeRequest(time: string) {
    const headers = {
      "x-story-user": owner,
      "x-story-time": time,
      "x-story-proof": createHmac("sha256", secret)
        .update([owner, time, JSON.stringify(body)].join("\n"))
        .digest("hex"),
    };
    return { body, get: (key: keyof typeof headers) => headers[key] };
  }
  const req = makeRequest(String(Date.now()));
  assert.equal((await createContext({ req: req as any })).owner, owner);
  assert.equal(
    (
      await createContext({
        req: { ...req, body: { query: "{me{id}}" } } as any,
      })
    ).owner,
    undefined,
  );
  assert.equal(
    (
      await createContext({
        req: makeRequest(String(Date.now() - 60000)) as any,
      })
    ).owner,
    undefined,
  );
});

test("misconfigured sandbox cannot create orders in production", async (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  process.env = { ...original, NODE_ENV: "production", STORY_SANDBOX: "1" };
  const {
    saveStory: { id },
  } = await query(create, { input });
  await query(`mutation{createOrder(id:"${id}"){orderId}}`, {}, "alice", true);
  assert.equal((await Proposal.findById(id)).checkout?.orderId, undefined);
});

for (const mode of ["test", "live"]) {
  test(`mocked Razorpay ${mode} key checks capture and recovers a lost callback offline`, async (t) => {
    // Replace the SDK resources before constructing a client. No provider calls.
    const secret = randomUUID();
    const original = process.env;
    t.after(() => {
      process.env = original;
    });
    process.env = {
      ...original,
      STORY_SANDBOX: "0",
      NODE_ENV: "production",
      RAZORPAY_KEY_ID: `rzp_${mode}_` + randomUUID(),
      RAZORPAY_KEY_SECRET: secret,
    };
    const orderId = "order_" + randomUUID();
    const paymentId = "pay_" + randomUUID();
    const {
      saveStory: { id },
    } = await query(create, { input });
    let creates = 0;
    const payment = {
      id: paymentId,
      order_id: orderId,
      status: "authorized",
      captured: false,
      amount: 2900,
      currency: "INR",
    };
    const sdk = Razorpay.prototype as unknown as { addResources(): void };
    t.mock.method(sdk, "addResources", function (this: object) {
      Object.assign(this, {
        orders: {
          async create(data: unknown) {
            assert.deepEqual(data, {
              amount: 2900,
              currency: "INR",
              receipt: id,
              notes: { story: id },
            });
            creates++;
            return { id: orderId };
          },
          async fetchPayments(order: string) {
            assert.equal(order, orderId);
            return { items: [payment] };
          },
        },
        payments: {
          async fetch(ref: string) {
            assert.equal(ref, paymentId);
            return payment;
          },
        },
      });
    });
    const check = 'mutation{createOrder(id:"' + id + '"){orderId published}}';
    await query(check, {}, "alice", true);
    assert.equal((await Proposal.findById(id)).shareUnlocked, false);
    const signature = createHmac("sha256", secret)
      .update(orderId + "|" + paymentId)
      .digest("hex");
    const verify = `mutation{verifyPayment(id:"${id}",orderId:"${orderId}",paymentId:"${paymentId}",signature:"${signature}"){publicId}}`;
    await query(verify, {}, "alice", true);
    payment.status = "captured";
    payment.captured = true;
    payment.amount = 1;
    await query(check, {}, "alice", true);
    await query(verify, {}, "alice", true);
    assert.equal((await Proposal.findById(id)).shareUnlocked, false);
    payment.amount = 2900;
    // The owner can recover without a callback. A late callback is idempotent.
    assert.equal((await query(check)).createOrder.published, true);
    const published = await Proposal.findById(id);
    assert.equal(published.checkout.paymentId, paymentId);
    assert.equal(
      (await query(verify)).verifyPayment.publicId,
      published.publicId,
    );
    assert.equal(creates, 1);
  });
}
