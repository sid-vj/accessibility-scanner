import { prisma } from '@/lib/prisma';

export async function getStoredFix(scanId: string, ruleId: string) {
    if (!scanId || !ruleId) return null;

    try {
        const stored = await prisma.generatedFix.findUnique({
            where: {
                scanId_ruleId: {
                    scanId,
                    ruleId
                }
            }
        });
        return stored ? stored.fixData : null;
    } catch (error) {
        console.error('Error fetching stored fix:', error);
        return null;
    }
}

export async function saveFix(scanId: string, ruleId: string, fixData: any) {
    if (!scanId || !ruleId || !fixData) return;

    try {
        await prisma.generatedFix.upsert({
            where: {
                scanId_ruleId: {
                    scanId,
                    ruleId
                }
            },
            create: {
                scanId,
                ruleId,
                fixData
            },
            update: {
                fixData
            }
        });
    } catch (error) {
        console.error('Error saving fix:', error);
    }
}
