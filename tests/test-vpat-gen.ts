import { VPATGenerator } from '../lib/vpat-generator';

const demoScanResult = {
    url: 'https://demo.accessify.ai',
    repoName: 'Accessify AI Demo',
    score: 78,
    targetUrl: 'https://demo.accessify.ai',
    reportJson: {
        totalViolations: 5,
        pages: [
            {
                url: 'https://demo.accessify.ai/home',
                violations: [
                    { id: 'image-alt', impact: 'critical', nodes: [{}, {}] }, // 1.1.1 Non-text Content
                    { id: 'color-contrast', impact: 'serious', nodes: [{}, {}, {}] },  // 1.4.3 Contrast
                    { id: 'label', impact: 'serious', nodes: [{}] } // 3.3.2 Labels or Instructions
                ]
            }
        ]
    },
    manualChecklist: {
        completedAt: new Date(),
        checklistData: {
            // Passing manual checks
            visual: { items: { textContrast: true } },
            keyboardNavigation: {
                items: {
                    tabOrder: true,
                    focusVisible: false, // Manual Fail
                    noKeyboardTraps: true
                }
            },
            screenReader: {
                items: {
                    pageTitle: true,
                    formLabels: true,
                    imageAlt: true
                }
            }
        }
    }
};

try {
    console.log('Generating Demo EU VPAT...');
    VPATGenerator.generate(demoScanResult, 'EU');
    console.log('✅ Demo EU VPAT generated (VPAT-EU-accessify_ai_demo.pdf)');

    console.log('Generating Demo US VPAT...');
    VPATGenerator.generate(demoScanResult, 'US');
    console.log('✅ Demo US VPAT generated (VPAT-US-accessify_ai_demo.pdf)');
} catch (e) {
    console.error('Error generating Demo VPAT:', e);
}
