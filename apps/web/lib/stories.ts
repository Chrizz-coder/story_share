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
    photos: [],
    age: 26,
    nickname: "Mimi",
    question:
      template === "romantic" ? "Another year of Sunday walks with me?" : null,
    customMessage:
      template === "romantic"
        ? "I still take the long way home past that little bookshop. It’s where you held my hand for the first time."
        : "Here’s to more late trains, loud songs and dancing in the kitchen. I hope this year surprises you in the best possible ways.",
  };
}
