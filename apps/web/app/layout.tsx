import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "./globals.css";
import NextAuthProvider from "@/components/NextAuthProvider";
export const metadata = {
  title: "StoryShare — Moments in Motion",
  description:
    "Make a moment. Leave a memory. Create a digital gift with photos, words and music.",
  referrer: "no-referrer",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <NextAuthProvider>{children}</NextAuthProvider>
      </body>
    </html>
  );
}
