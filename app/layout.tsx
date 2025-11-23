import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs'

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "AccessiCheck - Accessibility Compliance Scanner",
  description: "Scan your websites and repositories for WCAG compliance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${montserrat.variable} font-sans antialiased bg-gray-950 text-gray-100`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
