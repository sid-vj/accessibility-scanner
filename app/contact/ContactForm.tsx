
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

export function ContactForm() {
    const searchParams = useSearchParams();
    const scanId = searchParams.get("scanId");
    const project = searchParams.get("project");

    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const { register, handleSubmit, setValue } = useForm({
        defaultValues: {
            name: "",
            email: "",
            message: "",
            scanId: scanId || "",
            project: project || "",
        },
    });

    useEffect(() => {
        if (scanId) setValue("scanId", scanId);
        if (project) setValue("project", project);
    }, [scanId, project, setValue]);

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setMessage(null);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error("Failed to send message");

            setMessage({ type: "success", text: "Message sent successfully. We'll get back to you soon." });
        } catch (error) {
            setMessage({ type: "error", text: "Something went wrong. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                    <label className="text-sm font-medium text-gray-700">Name</label>
                    <input {...register("name", { required: true })} className="glass-input w-full rounded-lg px-4 py-2" placeholder="Jane Doe" />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <input {...register("email", { required: true })} type="email" className="glass-input w-full rounded-lg px-4 py-2" placeholder="jane@example.com" />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Reference Scan ID (Optional)</label>
                <input {...register("scanId")} className="glass-input w-full rounded-lg px-4 py-2 placeholder-muted-foreground/50" placeholder="e.g. user-project-date-id" />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Message</label>
                <textarea {...register("message", { required: true })} rows={5} className="glass-input w-full rounded-lg px-4 py-2" placeholder="How can we help you?" />
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="rounded-lg bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0077ED] hover:shadow-md disabled:opacity-50"
                >
                    {isLoading ? "Sending..." : "Send Message"}
                </button>
            </div>
        </form>
    );
}
