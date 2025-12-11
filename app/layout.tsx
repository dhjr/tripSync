import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Group Mapper",
  description: "Real-time location sharing for group trips",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-900 text-white antialiased">
        <main className="flex min-h-screen flex-col">{children}</main>
      </body>
    </html>
  );
}
