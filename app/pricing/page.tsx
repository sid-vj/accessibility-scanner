import { Header } from "@/components/Header";
import { PricingTable } from "@clerk/nextjs";

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <Header />
            <main className="pt-32 pb-24">
                <div className="container-enterprise">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h1 className="text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl mb-6">
                            Simple, transparent pricing.
                        </h1>
                        <p className="text-xl text-slate-500 mb-8">
                            Choose the plan that fits your needs. Managed directly via secure checkout.
                        </p>
                    </div>

                    {/* Clerk Pricing Table */}
                    <div className="flex justify-center">
                        <PricingTable />
                    </div>
                </div>
            </main>
        </div>
    );
}
