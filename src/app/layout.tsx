import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@radix-ui/themes/styles.css";
import { Theme } from '@radix-ui/themes';
import { Flex } from '@radix-ui/themes';

// Use NextJS font optimization for better performance and UX
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "robot-ui",
  description: "Frontend for toy robot simulator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="robot-ui-dark">
        <Theme appearance="dark">
          <Flex direction="column" align="center">
              {children}
          </Flex>
        </Theme>
      </body>
    </html>
  );
}
