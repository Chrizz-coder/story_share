import { randomBytes } from "node:crypto";
import Proposal from "../../models/Proposal.js";
import { owner, Context } from "../../context.js";
import { invalid, validateStory } from "../validators.js";

type ID = { id: string };
export const unavailable = () => invalid("Story unavailable.");
export function objectId(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw unavailable();
  return id;
}
export const mine = (id: string, ctx: Context) => ({
  _id: objectId(id),
  owner: owner(ctx),
  schemaVersion: 2,
});
const legacy = (id: string) => ({
  _id: objectId(id),
  schemaVersion: { $exists: false },
});
function audience(id: string) {
  if (/^[A-Za-z0-9_-]{32}$/.test(id))
    return { schemaVersion: 2, publicId: id, shareUnlocked: true };
  return legacy(id);
}
export function privateView(doc: any) {
  if (!doc) throw unavailable();
  return {
    ...doc.toObject(),
    id: doc.id,
    publicId: doc.shareUnlocked ? doc.publicId : null,
    checkoutStarted: Boolean(doc.checkout?.orderId),
  };
}
function adapt(doc: any) {
  if (!doc) throw unavailable();
  const data = doc.toObject();
  if (!data.schemaVersion) {
    data.template = data.template === "birthday" ? "birthday" : "romantic";
    data.question = data.template === "romantic" ? "Will you be mine?" : null;
    data.photos =
      data.photoData &&
      /^data:image\/(jpeg|png|webp);base64,/.test(data.photoData)
        ? [{ src: data.photoData, caption: "" }]
        : [];
    data.music = data.music === "none" ? "none" : "nocturne";
    data.theme = "midnight";
  }
  return data;
}
export const ProposalQueries = {
  async story(_: unknown, { id }: ID) {
    return adapt(await Proposal.findOne(audience(id)));
  },
  async getProposal(_: unknown, { id }: ID) {
    return privateView(await Proposal.findOne(legacy(id)));
  },
  async myStory(_: unknown, { id }: ID, ctx: Context) {
    return privateView(await Proposal.findOne(mine(id, ctx)));
  },
  async myStories(_: unknown, { before }: { before?: string }, ctx: Context) {
    const rows = await Proposal.find({
      owner: owner(ctx),
      schemaVersion: 2,
      ...(before ? { _id: { $lt: objectId(before) } } : {}),
    })
      .select("-photos -visits")
      .sort({ _id: -1 })
      .limit(20);
    return rows.map(privateView);
  },
};
const editable = {
  "checkout.orderId": { $exists: false },
  shareUnlocked: false,
};
export const ProposalMutations = {
  async saveStory(
    _: unknown,
    { id, input }: { id?: string; input: unknown },
    ctx: Context,
  ) {
    const user = owner(ctx);
    const fields = await validateStory(input);
    if (id)
      return privateView(
        await Proposal.findOneAndUpdate(
          { ...mine(id, ctx), ...editable },
          { $set: fields },
          { returnDocument: "after" },
        ),
      );
    return privateView(
      await Proposal.create({
        ...fields,
        owner: user,
        schemaVersion: 2,
        publicId: randomBytes(24).toString("base64url"),
      }),
    );
  },
  async deleteDraft(_: unknown, { id }: ID, ctx: Context) {
    if (
      !(await Proposal.deleteOne({ ...mine(id, ctx), ...editable }))
        .deletedCount
    )
      throw unavailable();
    return true;
  },
  async respond(
    _: unknown,
    { id, yes, replyId }: ID & { yes: boolean; replyId: string },
  ) {
    if (!/^[a-f0-9]{32}$/.test(replyId)) throw invalid("Invalid reply.");
    const filter = {
      ...audience(id),
      template: {
        $in: ["romantic", "marriage", "custom", "date", "invitation"],
      },
      $or: [
        { schemaVersion: { $exists: false } },
        { question: { $type: "string", $ne: "" } },
      ],
    };
    const response = yes ? "accepted" : "declined";
    const updated = await Proposal.updateOne(
      { ...filter, response: null, accepted: { $ne: true } },
      { $set: { response, accepted: yes, replyId } },
    );
    // A different link holder must get the same result for either guess.
    // Only the original submission can confirm a retry after a lost response.
    if (
      !updated.matchedCount &&
      !(await Proposal.exists({ ...filter, response, replyId }))
    )
      throw invalid("This link already has an answer or is unavailable.");
    return true;
  },
  async recordView(_: unknown, { id, visit }: ID & { visit: string }) {
    if (!/^[a-z0-9-]{36}$/i.test(visit)) throw invalid("Invalid visit.");
    await Proposal.updateOne(
      { ...audience(id), visits: { $ne: visit } },
      {
        $inc: { viewCount: 1 },
        $push: { visits: { $each: [visit], $slice: -128 } },
      },
    );
    return true;
  },
  async acceptProposal(_: unknown, { id }: ID) {
    return privateView(
      await Proposal.findOneAndUpdate(
        { ...legacy(id), response: { $ne: "declined" } },
        { accepted: true, response: "accepted" },
        { returnDocument: "after" },
      ),
    );
  },
  async incrementViewCount(_: unknown, { id }: ID) {
    return privateView(
      await Proposal.findOneAndUpdate(
        legacy(id),
        { $inc: { viewCount: 1 } },
        { returnDocument: "after" },
      ),
    );
  },
};
