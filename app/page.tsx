import { Hero } from "@/components/landing/Hero";
import { ImpactStats } from "@/components/landing/ImpactStats";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { EAASupport } from "@/components/landing/EAASupport";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { WhyAccessify } from "@/components/landing/WhyAccessify";
import { CTA } from "@/components/landing/CTA";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="flex flex-col min-h-screen bg-white">
      <Hero />
      <ImpactStats />
      <Features />
      <HowItWorks />
      <EAASupport />
      <ComparisonSection />
      <WhyAccessify />
      <CTA />
    </main>
  );
}
