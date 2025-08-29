import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SessionWrapper } from "@/components/session-wrapper";
import { AppWrapper } from "@/components/app-wrapper";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tutorly - AI-Powered Personalized Learning",
  description:
    "Unlock your potential with Tutorly, an AI-driven tutor that provides personalized lessons, instant feedback, and adaptive learning paths to help you master any subject",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <SessionWrapper>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AppWrapper>{children}</AppWrapper>
          </ThemeProvider>
        </SessionWrapper>
      </body>
    </html>
  );
}
