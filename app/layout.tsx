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
  description: "Stop manual auditing. Accessify AI automatically scans your code, detects WCAG violations, and generates instant one-click fixes. ensuring 100% compliance without the headache.",
  openGraph: {
    title: "Accessify AI | Automated Accessibility Compliance with AI",
    description: "Don't just find issues—fix them. accessify AI is the first AI-powered accessibility engine that scans your repo, identifies WCAG errors, and writes the fix for you.",
    type: "website",
  }
};

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectProvider } from "@/lib/contexts/ProjectContext";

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
          </ProjectProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
