"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

type ContactFormData = {
    name: string;
    email: string;
    company: string;
    phone: string;
    jobTitle: string;
    inquiryType: string;
    message: string;
    scanId?: string;
    project?: string;
};

export function ContactForm() {
    const searchParams = useSearchParams();
    const scanId = searchParams.get("scanId");
    const project = searchParams.get("project");

    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const { register, handleSubmit, setValue, formState: { errors } } = useForm<ContactFormData>({
        defaultValues: {
            name: "",
            email: "",
            company: "",
            phone: "",
            jobTitle: "",
            inquiryType: "General",
            message: "",
            scanId: scanId || "",
            project: project || "",
        },
    });

    useEffect(() => {
        if (scanId) setValue("scanId", scanId);
        if (project) setValue("project", project);
    }, [scanId, project, setValue]);

    const onSubmit = async (data: ContactFormData) => {
        setIsLoading(true);
        setMessage(null);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error("Failed to send message");

            setMessage({ type: "success", text: "Message sent successfully. We'll get back to you shortly." });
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
                    <label className="text-sm font-medium text-slate-700">Full Name <span className="text-red-500">*</span></label>
                    <input {...register("name", { required: "Name is required" })} className={cn("glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all", errors.name && "border-red-300 ring-1 ring-red-300")} placeholder="Jane Doe" />
                    {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Work Email <span className="text-red-500">*</span></label>
                    <input {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+$/i, message: "Invalid email" } })} type="email" className={cn("glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all", errors.email && "border-red-300 ring-1 ring-red-300")} placeholder="jane@company.com" />
                    {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Company Name</label>
                    <input {...register("company")} className="glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all" placeholder="Acme Inc." />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Job Title</label>
                    <input {...register("jobTitle")} className="glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all" placeholder="Product Manager" />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Phone Number</label>
                    <input {...register("phone")} className="glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all" placeholder="+1 (555) 000-0000" />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Inquiry Type</label>
                    <select {...register("inquiryType")} className="glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all">
                        <option value="General">General Inquiry</option>
                        <option value="Sales">Enterprise Sales</option>
                        <option value="Support">Technical Support</option>
                        <option value="Billing">Billing Question</option>
                        <option value="Partnership">Partnership</option>
                    </select>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Message <span className="text-red-500">*</span></label>
                <textarea {...register("message", { required: "Message is required" })} rows={5} className={cn("glass-input w-full rounded-lg px-4 py-2.5 bg-slate-50 border-transparent focus:bg-white transition-all", errors.message && "border-red-300 ring-1 ring-red-300")} placeholder="How can we help you?" />
                {errors.message && <p className="text-xs text-red-500">{errors.message.message}</p>}
            </div>

            {(scanId || project) && (
                <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-700 flex items-center gap-2">
                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Including context from scan <strong>{scanId}</strong></span>
                </div>
            )}

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full sm:w-auto rounded-lg bg-[#0F172A] px-8 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Sending...
                        </>
                    ) : (
                        "Send Message"
                    )}
                </button>
            </div>
        </form>
    );
}
