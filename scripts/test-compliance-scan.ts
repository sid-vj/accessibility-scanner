import { PrismaClient } from '@prisma/client';
import { runWebComplianceScan } from '../lib/workers/scan-worker';

const prisma = new PrismaClient();

async function testComplianceScan() {
    console.log('Starting Compliance Scan Test...');

    // 1. Create a dummy user (if needed) or use existing
    // For simplicity, we assume a user exists or we create a dummy one
    const userId = 'test-user-compliance';

    // Upsert user to ensure it exists
    await prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: {
            id: userId,
            email: 'test-compliance@example.com',
            name: 'Test User',
        }
    });

    // 2. Create a project with specific standards (e.g., Section 508)
    const project = await prisma.project.create({
        data: {
            userId,
            name: 'Section 508 Test Project',
            domain: 'https://example.com',
            standards: ['section508', 'wcag2a'],
        }
    });

    console.log(`Created project ${project.id} with standards: ${project.standards.join(', ')}`);

    // 3. Create a scan record
    const scan = await prisma.scanResult.create({
        data: {
            userId,
            projectId: project.id,
            targetUrl: 'https://example.com',
            scanType: 'URL',
            status: 'Queued',
            standards: project.standards,
        }
    });

    console.log(`Created scan ${scan.id} with standards: ${scan.standards.join(', ')}`);

    // 4. Run the worker function directly
    await runWebComplianceScan(scan.id);

    // 5. Verify the result
    const updatedScan = await prisma.scanResult.findUnique({
        where: { id: scan.id },
    });

    console.log(`Scan completed with status: ${updatedScan?.status}`);
    console.log(`Score: ${updatedScan?.score}`);

    if (updatedScan?.status === 'Completed' && updatedScan?.reportJson) {
        console.log('Report generated successfully.');
        const report = updatedScan.reportJson as any;
        if (report.violations && report.violations.length > 0) {
            console.log('Violations found:', report.violations.length);
            const firstViolation = report.violations[0];
            console.log('First violation tags:', firstViolation.tags);
            if (firstViolation.tags && firstViolation.tags.length > 0) {
                console.log('✓ Tags are present in violation data.');
            } else {
                console.log('✗ Tags are MISSING in violation data.');
            }
        } else {
            console.log('No violations found to verify tags.');
        }
    } else {
        console.error('Scan failed or no report generated.');
    }

    // Cleanup
    await prisma.scanResult.delete({ where: { id: scan.id } });
    await prisma.project.delete({ where: { id: project.id } });
    // await prisma.user.delete({ where: { id: userId } }); // Keep user for future tests

    console.log('Test completed.');
}

testComplianceScan()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
