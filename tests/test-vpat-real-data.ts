/**
 * Extended test: Fetch multiple scan types and verify VPAT generation with each.
 */
import { PrismaClient } from '@prisma/client';
import { VPATGenerator } from '../lib/vpat-generator';

async function main() {
    const prisma = new PrismaClient();

    try {
        // Test 1: URL scan (has pages array)
        const urlScan = await prisma.scanResult.findFirst({
            where: {
                status: 'Completed',
                scanType: 'URL',
                reportJson: { not: undefined }
            },
            include: { manualChecklist: true },
            orderBy: { createdAt: 'desc' }
        });

        // Test 2: Repo scan (has violations at root)
        const repoScan = await prisma.scanResult.findFirst({
            where: {
                status: 'Completed',
                scanType: 'GITHUB_REPO',
                reportJson: { not: undefined }
            },
            include: { manualChecklist: true },
            orderBy: { createdAt: 'desc' }
        });

        // Test 3: Scan with manual checklist
        const manualScan = await prisma.scanResult.findFirst({
            where: {
                status: 'Completed',
                reportJson: { not: undefined },
                manualChecklist: { isNot: null }
            },
            include: { manualChecklist: true },
            orderBy: { createdAt: 'desc' }
        });

        const scans = [
            { label: 'URL Scan', scan: urlScan },
            { label: 'Repo Scan', scan: repoScan },
            { label: 'Manual Checklist Scan', scan: manualScan }
        ];

        for (const { label, scan } of scans) {
            console.log(`\n${'='.repeat(50)}`);
            console.log(`TEST: ${label}`);
            console.log(`${'='.repeat(50)}`);

            if (!scan) {
                console.log(`⏭️  No ${label} found. Skipping.`);
                continue;
            }

            const report = scan.reportJson as any;
            console.log(`  ID: ${scan.id}`);
            console.log(`  Target: ${scan.targetUrl || scan.repoName}`);
            console.log(`  Score: ${scan.score}`);
            console.log(`  Report keys: ${Object.keys(report).join(', ')}`);

            // Analyze violation source
            const pagesCount = report.pages?.length || 0;
            const pagesViolations = report.pages?.reduce((sum: number, p: any) => sum + (p.violations?.length || 0), 0) || 0;
            const rootViolations = report.violations?.length || 0;
            const totalField = report.totalViolations || 0;

            console.log(`  Pages: ${pagesCount}, Pages violations: ${pagesViolations}, Root violations: ${rootViolations}, totalViolations field: ${totalField}`);
            console.log(`  Manual checklist: ${scan.manualChecklist ? 'Yes (Completed: ' + scan.manualChecklist.completedAt + ')' : 'No'}`);

            const scanResult = {
                url: scan.targetUrl || scan.repoName || 'Unknown',
                targetUrl: scan.targetUrl || undefined,
                repoName: scan.repoName || undefined,
                score: scan.score || 0,
                reportJson: report,
                violations: report.violations, // Pass root-level violations too
                manualChecklist: scan.manualChecklist ? {
                    completedAt: scan.manualChecklist.completedAt,
                    checklistData: scan.manualChecklist.checklistData
                } : null
            };

            // EU VPAT
            try {
                VPATGenerator.generate(scanResult, 'EU');
                console.log(`  ✅ EU VPAT generated`);
            } catch (e: any) {
                console.error(`  ❌ EU VPAT failed: ${e.message}`);
                console.error(`     ${e.stack?.split('\n')[1]}`);
            }

            // US VPAT
            try {
                VPATGenerator.generate(scanResult, 'US');
                console.log(`  ✅ US VPAT generated`);
            } catch (e: any) {
                console.error(`  ❌ US VPAT failed: ${e.message}`);
                console.error(`     ${e.stack?.split('\n')[1]}`);
            }
        }

    } catch (error: any) {
        console.error('Fatal error:', error.message);
        console.error(error.stack);
    } finally {
        await prisma.$disconnect();
    }
}

main();
