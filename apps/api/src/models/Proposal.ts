import mongoose, { Schema } from "mongoose";

const ProposalSchema = new Schema(
  {
    schemaVersion: Number,
    owner: String,
    publicId: String,
    question: String,
    eventTitle: String,
    eventTime: String,
    venue: String,
    response: { type: String, enum: ["accepted", "declined"] },
    replyId: { type: String, select: false },
    visits: [String],
    checkout: {
      orderId: String,
      gateway: String,
      paymentId: String,
      key: String,
    },
    photos: [{ _id: false, src: String, caption: String }],
    recipientName: { type: String, required: true },
    senderName: { type: String, required: true },
    template: {
      type: String,
      enum: [
        "romantic",
        "marriage",
        "date",
        "birthday",
        "custom",
        "memory",
        "invitation",
        "thanks",
      ],
      required: true,
    },
    customMessage: { type: String, default: "" },
    theme: { type: String, required: true },
    music: { type: String, required: true },
    age: { type: Number },
    nickname: { type: String },
    photoData: { type: String }, // Optional Base64 or URL
    viewCount: { type: Number, default: 0 },
    accepted: { type: Boolean, default: false },
    shareUnlocked: { type: Boolean, default: false },
  },
  { timestamps: true },
);

ProposalSchema.index({ owner: 1, _id: -1 });
for (const key of ["publicId", "checkout.orderId", "checkout.paymentId"]) {
  ProposalSchema.index({ [key]: 1 }, { unique: true, sparse: true });
}

export const Proposal =
  mongoose.models.Proposal || mongoose.model("Proposal", ProposalSchema);
export default Proposal;
