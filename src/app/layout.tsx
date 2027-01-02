import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import MotionProvider from "@/components/motion-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Intervexa — AI-Powered Interview Preparation Platform",
    template: "%s · Intervexa",
  },
  description:
    "Practice interviews, get AI feedback, and ace your next technical interview with role-based mock sessions, rubric scoring, and performance tracking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#101820]">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
