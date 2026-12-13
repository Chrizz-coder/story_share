import { z } from "zod";
import sharp from "sharp";
import { GraphQLError } from "graphql";
const optional = z.string().trim().max(100).nullish();
const name = z.string().trim().min(1).max(60);
const input = z.object({
  recipientName: name,
  senderName: name,
  template: z.enum(["romantic", "birthday", "memory", "invitation", "thanks"]),
  theme: z.enum(["midnight", "parchment"]),
  music: z.enum(["none", "nocturne", "dawn"]),
  customMessage: z.string().trim().min(1).max(1200),
  age: z.number().int().min(1).max(130).nullish(),
  nickname: optional,
  question: optional,
  eventTitle: optional,
  eventTime: optional,
  venue: optional,
  photos: z
    .array(
      z.object({
        src: z.string().max(560000),
        caption: z.string().trim().max(140),
      }),
    )
    .max(6),
});
export const invalid = (message: string) =>
  new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
export async function validateStory(raw: unknown) {
  const parsed = input.safeParse(raw);
  if (!parsed.success)
    throw invalid("Check " + parsed.error.issues[0].path.join(" ") + ".");
  const story = parsed.data;
  if (
    story.template === "memory"
      ? story.photos.length === 0
      : story.photos.length > 1
  )
    throw invalid("Check the number of photos for this story.");
  if (story.template === "invitation") {
    const date = story.eventTime;
    if (
      !story.eventTitle ||
      !story.venue ||
      !date ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date) ||
      isNaN(Date.parse(date + "Z")) ||
      new Date(date + "Z").toISOString().slice(0, 16) !== date
    )
      throw invalid("Include an event, valid date, time and location.");
    story.question = "Will you join me?";
  } else {
    story.eventTitle = story.venue = story.eventTime = null;
    if (story.template !== "romantic") story.question = null;
  }
  if (story.template !== "birthday") {
    story.age = null;
    story.nickname = null;
  }
  for (const photo of story.photos) {
    try {
      if (!photo.src.startsWith("data:image/jpeg;base64,")) throw Error();
      const bytes = Buffer.from(photo.src.slice(23), "base64");
      const image = sharp(bytes, {
        limitInputPixels: 4000000,
        failOn: "warning",
      });
      if ((await image.metadata()).format !== "jpeg") throw Error();
      const safe = await image
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: 82 })
        .toBuffer();
      if (safe.length > 410000) throw Error();
      photo.src = "data:image/jpeg;base64," + safe.toString("base64");
    } catch {
      throw invalid("Use a smaller, valid photograph.");
    }
  }
  return story;
}
