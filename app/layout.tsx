import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import "./globals.css";

// Lexend was designed for easier reading; it is self-hosted by next/font, so no request goes to Google
// from the learner's phone.
const lexend = Lexend({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-lexend", display: "swap" });

export const metadata: Metadata = {
  title: "SmartTutor",
  description: "Guided lessons, practice and revision for school students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full antialiased ${lexend.variable}`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
