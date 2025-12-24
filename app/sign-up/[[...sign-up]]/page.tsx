import { SignUp } from "@clerk/nextjs";

export default function Page() {
    return (
        <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4">
            <SignUp
                appearance={{
                    elements: {
                        rootBox: "mx-auto",
                        card: "bg-white shadow-sm border border-slate-200",
                        headerTitle: "text-[#0F172A]",
                        headerSubtitle: "text-slate-500",
                        socialButtonsBlockButton: "border-slate-200 hover:bg-slate-50",
                        formButtonPrimary: "bg-[#0071E3] hover:bg-[#0077ED]",
                        footerActionLink: "text-blue-600 hover:text-blue-700"
                    }
                }}
            />
        </div>
    );
}
