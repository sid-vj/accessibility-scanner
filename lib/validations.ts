import { z } from 'zod';

export const ScanUrlSchema = z.object({
    url: z.string().url({ message: "Invalid URL provided" }).min(1, "URL is required"),
    projectId: z.string().optional(),
    standards: z.array(z.string()).optional()
});

export const GenerateFixSchema = z.object({
    violations: z.array(z.object({
        id: z.string().min(1),
        impact: z.string().optional(),
        help: z.string().optional(),
        nodes: z.array(z.any()).optional()
    })).min(1, "At least one violation is required")
});
