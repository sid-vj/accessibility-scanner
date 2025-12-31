import { WaitlistHero } from "@/components/waitlist/WaitlistHero";
import { Features } from "@/components/landing/Features";
import { EAASupport } from "@/components/landing/EAASupport";
import { ComparisonSection } from "@/components/landing/ComparisonSection";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen bg-white">
      <WaitlistHero />
      <Features />
      <EAASupport />
      <ComparisonSection />
    </main>
  );
}
