
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface ProfileFormProps {
    user: {
        name?: string | null;
        email?: string | null;
        company?: string | null;
        industry?: string | null;
        website?: string | null;
        linkedin?: string | null;
        github?: string | null;
        twitter?: string | null;
        instagram?: string | null;
    };
}

export function ProfileForm({ user }: ProfileFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const { register, handleSubmit } = useForm({
        defaultValues: {
            name: user.name || "",
            company: user.company || "",
            industry: user.industry || "",
            website: user.website || "",
            linkedin: user.linkedin || "",
            github: user.github || "",
            twitter: user.twitter || "",
            instagram: user.instagram || "",
        },
    });

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setMessage(null);

        try {
            const res = await fetch("/api/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error("Failed to update profile");

            setMessage({ type: "success", text: "Profile updated successfully." });
            router.refresh();
        } catch (error) {
            setMessage({ type: "error", text: "Something went wrong. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {message && (
                <div className={cn(
                    "rounded-lg p-4 text-sm font-medium",
                    message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
                )}>
                    {message.text}
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                    <input {...register("name")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="John Doe" />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <input value={user.email || ""} disabled className="glass-input w-full rounded-lg px-4 py-2 opacity-60 cursor-not-allowed" />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Company / Organization</label>
                    <input {...register("company")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="Acme Inc." />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Industry</label>
                    <input {...register("industry")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="Software, Education, etc." />
                </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">Social Links</h3>
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Website</label>
                        <input {...register("website")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="https://example.com" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">LinkedIn</label>
                        <input {...register("linkedin")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="https://linkedin.com/in/..." />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">GitHub</label>
                        <input {...register("github")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="https://github.com/..." />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">X / Twitter</label>
                        <input {...register("twitter")} className="glass-input w-full rounded-lg px-4 py-2" placeholder="https://x.com/..." />
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="rounded-lg bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0077ED] hover:shadow-md disabled:opacity-50"
                >
                    {isLoading ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </form>
    );
}
