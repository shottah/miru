import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Miru - Track Your Anime",
  description: "Your anime tracking companion",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
