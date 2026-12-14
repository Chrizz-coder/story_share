export const collection = {
  romantic: {
    name: "The Sealed Letter",
    kind: "Love",
    action: "Break the seal",
    description:
      "A wax seal, a few honest words and a question only they can answer.",
  },
  birthday: {
    name: "The Midnight Wish",
    kind: "Birthday",
    action: "Unwrap the gift",
    description:
      "A ribbon to untie, a candle to blow out and a wish made just for them.",
  },
  memory: {
    name: "Our Little Universe",
    kind: "Memory Film",
    action: "Start the film",
    description:
      "One to six photographs, your captions and a letter for the closing credits.",
  },
  invitation: {
    name: "An Invitation",
    kind: "Date night",
    action: "Open the ticket",
    description:
      "An evening for two. Set a time and a place, then wait for their reply.",
  },
  thanks: {
    name: "A Quiet Thank You",
    kind: "Gratitude",
    action: "Unfold the note",
    description:
      "A small note for a kindness you still remember. No reply needed.",
  },
};
export type Kind = keyof typeof collection;
export const kinds = Object.keys(collection) as Kind[];
export type Story = {
  recipientName: string;
  senderName: string;
  template: Kind;
  customMessage: string;
  theme: string;
  music: string;
  age?: number | null;
  nickname?: string | null;
  eventTitle?: string | null;
  venue?: string | null;
  eventTime?: string | null;
  question?: string | null;
  photos: { src: string; caption: string }[];
};
export function sample(template: Kind): Story {
  return {
    template,
    recipientName: "Mira",
    senderName: "Arun",
    music: "nocturne",
    theme: "midnight",
    photos:
      template === "memory"
        ? [
            {
              src: "/art/memory.webp",
              caption: "The coast, the long way home.",
            },
            {
              src: "/art/romantic.webp",
              caption: "The letter you left in my suitcase.",
            },
          ]
        : [],
    eventTitle: "Cinema under the stars",
    venue: "Rose Garden, gate two",
    eventTime: "2027-08-21T19:30",
    age: 26,
    nickname: "Mimi",
    question:
      template === "invitation"
        ? "Will you join me?"
        : template === "romantic"
          ? "Another year of Sunday walks with me?"
          : null,
    customMessage:
      template === "invitation"
        ? "I’ll bring the blanket. You pick the snacks."
        : template === "thanks"
          ? "You took the late train just to sit beside me. I’ve never forgotten that quiet ride home."
          : template === "memory"
            ? "There are a hundred photos I forgot to take. I remember those days best of all."
            : template === "romantic"
              ? "I still take the long way home past that little bookshop. It’s where you held my hand for the first time."
              : "Here’s to more late trains, loud songs and dancing in the kitchen. I hope this year surprises you in the best possible ways.",
  };
}
