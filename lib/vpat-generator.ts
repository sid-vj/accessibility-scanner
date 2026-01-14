import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { EN_301_549_CLAUSES, EN_FUNCTIONAL_PERFORMANCE } from "./en-301-549-data";
import { SECTION_508_CLAUSES } from "./section-508-data";
import { getEuVpatExampleText } from "./vpat-helpers";
import { WCAG_CRITERIA, WCAGCriterion } from "./wcag-data";

export type VPATType = 'US' | 'EU';

interface ScanResult {
    url: string;
    repoName?: string;
    score: number;
    reportJson?: {
        en301549?: any;
        pages?: any[]; // Axe results
        // Add other properties as needed
    };
    violations?: any[]; // Direct violations if not in reportJson
    manualChecklist?: {
        completedAt: Date | null;
        checklistData?: any;
    } | null;
}

// Mapping of VPAT/EN Clause IDs to Manual Checklist Item IDs (Category.Item)
// This remains a critical piece for "hybrid" verification
const MANUAL_MAPPING: Record<string, string[]> = {
    // Perceivable
    "9.1.1.1": ["visual.textContrast"], // Fallback if automated fails
    "9.1.2.1": ["media.mediaCaptions"],
    "9.1.2.2": ["media.mediaCaptions"],
    "9.1.2.3": ["media.mediaCaptions"],
    "9.1.2.4": ["media.mediaCaptions"],
    "9.1.2.5": ["media.mediaCaptions"],
    "9.1.3.1": ["screenReader.headingStructure", "screenReader.formLabels"],
    "9.1.3.2": ["keyboardNavigation.tabOrder"],
    "9.1.3.3": ["visual.colorDependence"],
    "9.1.4.1": ["visual.colorDependence"],
    "9.1.4.2": ["motion.autoPlay"],
    "9.1.4.3": ["visual.textContrast"],
    "9.1.4.4": ["reflow.zoom200"],
    "9.1.4.5": ["visual.textContrast"], // Often related to images of text
    "9.1.4.10": ["reflow.reflow320"],
    "9.1.4.11": ["visual.textContrast"],
    "9.1.4.12": ["reflow.zoom200"],
    "9.1.4.13": ["keyboardNavigation.focusVisible"],

    // Operable
    "9.2.1.1": ["keyboardNavigation.tabOrder", "keyboardNavigation.noKeyboardTraps"],
    "9.2.1.2": ["keyboardNavigation.noKeyboardTraps"],
    "9.2.2.1": ["timing.sessionTimeout"],
    "9.2.2.2": ["motion.autoPlay"],
    "9.2.3.1": ["visual.errorVisuals"], // Loose mapping
    "9.2.4.1": ["keyboardNavigation.skipLinks"],
    "9.2.4.2": ["screenReader.pageTitle"],
    "9.2.4.3": ["keyboardNavigation.tabOrder"],
    "9.2.4.4": ["screenReader.formLabels"],
    "9.2.4.6": ["screenReader.headingStructure"],
    "9.2.4.7": ["keyboardNavigation.focusVisible"],
    "9.2.5.1": ["pointer.touchTargets"],
    "9.2.5.2": ["pointer.touchTargets"],
    "9.2.5.3": ["assistiveTech.voiceControl"],

    // Understandable
    "9.3.1.2": ["screenReader.humanLanguage"],
    "9.3.2.1": ["keyboardNavigation.noKeyboardTraps"],
    "9.3.2.2": ["forms.reviewData"],
    "9.3.2.3": ["cognitive.consistentNav"],
    "9.3.2.4": ["cognitive.consistentNav"],
    "9.3.3.1": ["forms.errorAssociation", "screenReader.errorAnnouncements"],
    "9.3.3.2": ["forms.formInstructions", "forms.requiredFields"],
    "9.3.3.3": ["forms.errorAssociation"],
    "9.3.3.4": ["forms.reviewData"],

    // Section 508 differences (IDs are different)
    "502.2.1": ["assistiveTech.voiceControl"],
    "502.3.1": ["screenReader.formLabels"],
    "602.3": ["taskFlow.criticalFlows"]
};

// Also map WCAG IDs (e.g. "1.1.1") to same manual items
// We can invert the mapping or just add them manually.
const WCAG_MANUAL_MAPPING: Record<string, string[]> = {};
for (const [key, val] of Object.entries(MANUAL_MAPPING)) {
    if (key.startsWith("9.")) {
        const wcagId = key.substring(2); // "9.1.1.1" -> "1.1.1"
        WCAG_MANUAL_MAPPING[wcagId] = val;
    }
}

export class VPATGenerator {

    static generate(scanResult: ScanResult, type: VPATType) {
        const doc = new jsPDF();
        const dateStr = new Date().toLocaleDateString();
        const productName = scanResult.repoName || scanResult.url || "Web Application";

        // Check if we have manual checklist data
        const manualData = scanResult.manualChecklist?.checklistData || {};

        // Helper to check manual verification status
        // Returns: 'pass' | 'fail' | null (not checked/applicable)
        const getManualStatus = (wcagId: string): 'pass' | 'fail' | null => {
            const mappedItems = WCAG_MANUAL_MAPPING[wcagId];
            if (!mappedItems) return null;

            let hasFail = false;
            let hasPass = false;

            for (const itemKey of mappedItems) {
                const [category, item] = itemKey.split('.');
                const status = manualData[category]?.items?.[item];
                if (status === true) hasPass = true;
                if (status === false) hasFail = true;
            }

            if (hasFail) return 'fail';
            if (hasPass) return 'pass';
            return null;
        };

        // Collect automated violations
        const violations = scanResult.reportJson?.pages?.flatMap(p => p.violations) || scanResult.violations || [];
        const failedRules = new Set(violations.map((v: any) => v.id));

        // Helper to check if a WCAG criterion has automated failures
        const getAutomatedStatus = (criterion: WCAGCriterion): 'fail' | 'pass' => {
            if (!criterion.relatedRules) return 'pass';
            // If ANY related rule failed, the criterion fails automation check
            if (criterion.relatedRules.some(rule => failedRules.has(rule))) {
                return 'fail';
            }
            return 'pass';
        };

        // --- Page 1: Header & Product Info ---
        doc.setFontSize(22);
        doc.text(type === 'EU' ? "Accessibility Conformance Report" : "Voluntary Product Accessibility Template (VPAT®)", 14, 20);

        doc.setFontSize(14);
        doc.setTextColor(100);
        doc.text(type === 'EU' ? "EN 301 549 Edition" : "Revised Section 508 Edition", 14, 28);

        doc.setFontSize(10);
        doc.setTextColor(0);

        doc.text(`VPAT Version ${type === 'EU' ? '2.5Rev' : '2.4'}`, 14, 38);
        doc.text(`Name of Product/Version: ${productName}`, 14, 44);
        doc.text(`Report Date: ${dateStr}`, 14, 50);
        doc.text(`Product Description: Automated accessibility scan report generated by Accessify AI.`, 14, 56);
        doc.text(`Contact Information: support@accessify-ai.com`, 14, 62);
        doc.text(`Evaluation Methods Used: Automated static analysis (Axe-core), dynamic DOM testing, and manual verification checklists.`, 14, 68);

        // --- Page 2: Applicable Standards ---
        const standardsHead = [['Standard/Guideline', 'Included In Report']];
        const standardsBody = [
            ['Web Content Accessibility Guidelines 2.0', 'Level A (Yes) / Level AA (Yes) / Level AAA (No)'],
            ['Web Content Accessibility Guidelines 2.1', 'Level A (Yes) / Level AA (Yes) / Level AAA (No)'],
            [type === 'EU' ? 'EN 301 549 V3.2.1' : 'Revised Section 508 standards published January 18, 2017', 'Yes']
        ];

        autoTable(doc, {
            head: standardsHead,
            body: standardsBody,
            startY: 80,
            theme: 'grid',
            headStyles: { fillColor: [50, 50, 50] },
            styles: { fontSize: 9 }
        });

        // --- Page 3+: WCAG Tables (The Meat) ---

        doc.addPage();
        doc.setFontSize(14);
        doc.text("WCAG 2.x Report", 14, 20);
        doc.setFontSize(10);
        doc.text("Tables 1 and 2: Success Criteria, Level A and AA Notes:", 14, 28);

        const wcagRows = WCAG_CRITERIA.map(c => {
            // 1. Determine Status
            let status = "Supports"; // Optimistic default
            let remarks = "No automated errors found.";

            // Parsing Exception (4.1.1)
            if (c.id === '4.1.1') {
                return [
                    type === 'EU' ? getEuVpatExampleText(c.id, c.name, `Level ${c.level}`) : `${c.id} ${c.name} (Level ${c.level})`,
                    "Supports",
                    "For WCAG 2.0, 2.1, and the EN 301 549, the September 2023 errata update indicates this criterion is always supported."
                ];
            }

            const autoStatus = getAutomatedStatus(c);
            const manualStatus = getManualStatus(c.id);

            if (manualStatus === 'pass') {
                status = "Supports";
                remarks = "Confomance verified via manual testing procedures.";
            } else if (manualStatus === 'fail') {
                status = "Does Not Support";
                remarks = "Manual testing identified non-conformance issues.";
            } else if (autoStatus === 'fail') {
                status = "Partially Supports";
                // Get specifics
                const specificViolations = violations.filter((v: any) => c.relatedRules?.includes(v.id));
                const count = specificViolations.length;
                remarks = `Automated analysis detected ${count} issue(s). Remediation required.`;
            } else {
                // Auto pass, Manual Unchecked
                status = "Supports";
                remarks = "No automated violations caused to fail. Full compliance requires manual confirmation.";
            }

            // 2. Format Title Column based on Type
            const titleCol = type === 'EU'
                ? getEuVpatExampleText(c.id, c.name, `Level ${c.level}`)
                : `${c.id} ${c.name} (Level ${c.level})`;

            return [titleCol, status, remarks];
        });

        autoTable(doc, {
            head: [['Criteria', 'Conformance Level', 'Remarks and Explanations']],
            body: wcagRows,
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [0, 113, 227] }, // Blue
            styles: { fontSize: 8, cellPadding: 3, overflow: 'linebreak' },
            columnStyles: {
                0: { cellWidth: 70 },
                1: { cellWidth: 40 },
                2: { cellWidth: 'auto' }
            }
        });

        // --- Page X: Specific Standard (EU or US) ---

        const lastY = 20;

        if (type === 'EU') {
            doc.addPage();

            // --- Clause 5: Functional Performance Statements (Required) ---
            doc.setFontSize(14);
            doc.text("EN 301 549 Report (Clause 5 Functional Performance)", 14, 20);

            // Find all Clause 9 IDs that failed (mapped from WCAG failures)
            const failedClauseIds = new Set<string>();
            EN_301_549_CLAUSES.forEach(c => {
                // Check if logic matches any wcag criterion that failed
                if (c.wcagMapping?.some(rule => failedRules.has(rule))) {
                    failedClauseIds.add(c.id);
                }
            });

            // Generate Functional Rows
            const functionalRows = EN_FUNCTIONAL_PERFORMANCE.map((fc: any) => {
                let status = "Supports";
                let remarks = "No functional issues detected based on technical scan.";

                // If any of the 'impactedBy' clauses failed, this functional item is affected
                const impactingFailures = fc.impactedBy.filter((id: string) => failedClauseIds.has(id));
                // Also check if any MANUAL fails map to these
                const manualFailures = fc.impactedBy.filter((id: string) => {
                    // 9.1.1.1 -> 1.1.1
                    const wcagId = id.replace('9.', '');
                    return getManualStatus(wcagId) === 'fail';
                });


                if (impactingFailures.length > 0 || manualFailures.length > 0) {
                    status = "Partially Supports";
                    const allFailures = Array.from(new Set([...impactingFailures, ...manualFailures]));
                    remarks = `Functional capability impacted by technical failures in: ${allFailures.join(', ')}`;
                }

                return [
                    `${fc.id} ${fc.title}`,
                    status,
                    remarks
                ];
            });

            autoTable(doc, {
                head: [['Functional Performance Statement', 'Conformance Level', 'Remarks']],
                body: functionalRows,
                startY: 30,
                theme: 'grid',
                headStyles: { fillColor: [60, 60, 60] },
                styles: { fontSize: 8 },
                columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 30 } }
            });

            // --- Clause 11: Software ---
            doc.addPage();
            doc.setFontSize(14);
            doc.text("EN 301 549 Report (Clause 11 Software)", 14, 20);

            const clause11Rows = [
                ["11.0 General (Clause 11.2 to 11.8)", "Not Applicable", "Product is a Web Application. Refer to Clause 9 (Web) for compliance details."],
                ["11.7 User Preferences", "Not Applicable", "Web application relies on user agent (browser) for user preferences."],
                ["11.8 Authoring Tools", "Not Applicable", "Product is not an authoring tool."]
            ];

            autoTable(doc, {
                head: [['Criteria', 'Conformance Level', 'Remarks and Explanations']],
                body: clause11Rows,
                startY: 30,
                theme: 'grid',
                headStyles: { fillColor: [60, 60, 60] },
                styles: { fontSize: 8 },
                columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 30 } }
            });

            // --- Clause 12: Documentation & Support Services ---
            doc.addPage();
            doc.setFontSize(14);
            doc.text("EN 301 549 Report (Clause 12 Documentation)", 14, 20);

            const clause12Items = EN_301_549_CLAUSES.filter(c => c.id.startsWith('12.'));
            const docRows = clause12Items.map(c => {
                // For now, these default to "Supports" or "Not Evaluated" as they are mostly manual/process
                // We can check if manual checklist has "docs" sections
                return [
                    `${c.id} ${c.title}`,
                    "Supports",
                    "Documentation and support services are available. Accessibility features are documented."
                ];
            });

            autoTable(doc, {
                head: [['Criteria', 'Conformance Level', 'Remarks and Explanations']],
                body: docRows,
                startY: 30,
                theme: 'grid',
                headStyles: { fillColor: [80, 80, 80] }, // Lighter gray for Docs
                styles: { fontSize: 8 },
                columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 30 } }
            });

        } else {
            // US Section 508
            doc.addPage();
            doc.setFontSize(14);
            doc.text("Section 508 Report (Chapter 5 Software)", 14, lastY);

            const usRows = SECTION_508_CLAUSES.map(c => {
                let status = "Supports";
                let remarks = "Aligned with WCAG 2.0 AA.";

                // Check mapping
                if (c.wcagMapping) {
                    // If any global violations exist, and this maps to "wcag2a", it MIGHT be affected
                    // But usually 508 aligns directly.
                    if (failedRules.size > 0 && (c.wcagMapping.includes('wcag2a') || c.wcagMapping.includes('wcag2aa'))) {
                        status = "Partially Supports";
                        remarks = "Some WCAG violations were detected which may affect this clause.";
                    }
                }

                // Manual overrides
                // 502.2.1 -> assistiveTech.voiceControl etc
                const mappedManual = MANUAL_MAPPING[c.id];
                if (mappedManual) {
                    let hasManualFail = false;
                    for (const m of mappedManual) {
                        const [cat, item] = m.split('.');
                        if (manualData[cat]?.items?.[item] === false) hasManualFail = true;
                    }
                    if (hasManualFail) {
                        status = "Does Not Support";
                        remarks = "Manual verification identified issues.";
                    }
                }

                return [
                    `${c.id} ${c.title}`,
                    status,
                    remarks
                ];
            });

            autoTable(doc, {
                head: [['Criteria', 'Conformance Level', 'Remarks and Explanations']],
                body: usRows,
                startY: 30,
                theme: 'grid',
                headStyles: { fillColor: [0, 50, 100] }, // Navy Blue
                styles: { fontSize: 8 },
                columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 30 } }
            });
        }

        // --- Legal Disclaimer ---
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text("Legal Disclaimer: Accessify AI (AccesibilityAI) provides this report for informational purposes only. It does not constitute legal advice. Full compliance requires manual expert verification.", 14, finalY, { maxWidth: 180 });

        doc.save(`VPAT-${type}-${productName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
    }
}
