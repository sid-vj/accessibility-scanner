
import { VPATGenerator } from '../lib/vpat-generator';

const mockScanResult = {
    url: 'https://example.com',
    repoName: 'Test Project',
    score: 85,
    reportJson: {
        pages: [
            {
                violations: [
                    { id: 'image-alt', impact: 'critical', nodes: [{}, {}] }, // 1.1.1
                    { id: 'color-contrast', impact: 'serious', nodes: [{}] }  // 1.4.3
                ]
            }
        ]
    },
    manualChecklist: {
        completedAt: new Date(),
        checklistData: {
            visual: { items: { textContrast: true } } // Manual override for contrast?
        }
    }
};

try {
    console.log('Generating EU VPAT...');
    VPATGenerator.generate(mockScanResult, 'EU');
    console.log('EU VPAT generated successfully.');

    console.log('Generating US VPAT...');
    VPATGenerator.generate(mockScanResult, 'US');
    console.log('US VPAT generated successfully.');
} catch (e) {
    console.error('Error generating VPAT:', e);
}
