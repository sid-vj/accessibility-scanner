import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs'

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Accessify AI | Fix Accessibility Issues Before Production",
  description: "Stop manual auditing. Accessify AI automatically scans your code for WCAG & EAA compliance violations, and generates instant one-click fixes. Ensure your app meets global accessibility standards without the headache.",
  openGraph: {
    title: "Accessify AI | Fix Accessibility Issues Before Production",
    description: "Don't just find issues—fix them. Accessify AI is the first AI-powered engine that scans your repo, identifies WCAG 2.1 & EAA errors, and writes the code fix for you.",
    type: "website",
  }
};

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectProvider } from "@/lib/contexts/ProjectContext";

import { Analytics } from "@vercel/analytics/react"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${inter.variable} font-sans antialiased flex flex-col min-h-screen`}
          suppressHydrationWarning={true}
        >
          <ProjectProvider>
            <Header />
            <div className="flex-grow">
              {children}
            </div>
            <Footer />
            <Analytics />
          </ProjectProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
