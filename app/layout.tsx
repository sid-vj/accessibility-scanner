import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs'

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Accessify AI - Accessibility Compliance Scanner",
  description: "Automated WCAG compliance testing for websites and repositories.",
  icons: {
    icon: "/aailogo.png",
  },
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
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
          </ProjectProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
