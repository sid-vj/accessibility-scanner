import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { WhyAccessify } from "@/components/landing/WhyAccessify";
import { Pricing } from "@/components/landing/Pricing";
import { CTA } from "@/components/landing/CTA";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen bg-white selection:bg-blue-100 selection:text-blue-900">
      <Hero />
      <Features />
      <HowItWorks />
      <WhyAccessify />
      <Pricing />
      <CTA />
    </main>
  );
}
