import { Features } from "@/components/landing/Features";
import { WaitlistHero } from "@/components/waitlist/WaitlistHero";
import { ComparisonSection } from "@/components/landing/ComparisonSection";

export default function WaitlistPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <main>
                <WaitlistHero />
                <Features />

                <ComparisonSection />
            </main>
        </div>
    );
}

