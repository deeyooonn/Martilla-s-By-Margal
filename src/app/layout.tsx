import type { Metadata } from "next";
import { Fraunces, Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/motion-provider";
import { ThemeProvider } from "@/components/theme-toggle";
import { ChatWidget } from "@/components/chat-widget";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Martila's Pickleball Court by Margal — Play • Rally • Connect",
  description:
    "Two covered pickleball courts—MARTA and NILA—at Margal Sports Center. Open daily 8:00 AM to 12:00 AM in 2-hour blocks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${barlowCondensed.variable} ${inter.variable}`}
    >
      <body className="bg-paper-50 text-ink-900 font-body antialiased min-h-screen flex flex-col">
        <MotionProvider>
          <ThemeProvider>
            <ChatWidget>{children}</ChatWidget>
          </ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
