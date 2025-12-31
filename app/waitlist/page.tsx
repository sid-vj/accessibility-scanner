import { WaitlistHero } from "@/components/waitlist/WaitlistHero";
import { Features } from "@/components/landing/Features";
import { EAASupport } from "@/components/landing/EAASupport";
import { ComparisonSection } from "@/components/landing/ComparisonSection";

export default function WaitlistPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <main>
                <WaitlistHero />
                <Features />
                <EAASupport />
                <ComparisonSection />
            </main>
        </div>
    );
}

