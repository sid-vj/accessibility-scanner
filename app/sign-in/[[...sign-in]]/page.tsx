import { SignIn } from "@clerk/nextjs";

export default function Page() {
    return (
        <div className="flex justify-center items-center min-h-screen bg-[#F5F5F7]">
            <SignIn appearance={{
                elements: {
                    card: "glass-card shadow-xl border-0",
                    rootBox: "glass-card-container"
                }
            }} />
        </div>
    );
}
