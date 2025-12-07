import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuickTutor - Master English Speaking",
  description: "Master English Speaking with AI & Expert Tutors. Practice English conversation with our AI tutor for free, or book sessions with certified human tutors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

