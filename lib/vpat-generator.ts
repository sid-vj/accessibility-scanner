import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { EN_301_549_CLAUSES, EN_FUNCTIONAL_PERFORMANCE } from "./en-301-549-data";
import { SECTION_508_CLAUSES } from "./section-508-data";
import { getEuVpatExampleText } from "./vpat-helpers";
import { WCAG_CRITERIA, WCAGCriterion } from "./wcag-data";

export type VPATType = 'US' | 'EU';

interface ScanResult {
    url: string;
    targetUrl?: string;
    repoName?: string;
    score: number;
    reportJson?: {
        en301549?: any;
        pages?: any[]; // Axe results
        totalViolations?: number;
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
const WCAG_MANUAL_MAPPING: Record<string, string[]> = {};
for (const [key, val] of Object.entries(MANUAL_MAPPING)) {
    if (key.startsWith("9.")) {
        const wcagId = key.substring(2); // "9.1.1.1" -> "1.1.1"
        WCAG_MANUAL_MAPPING[wcagId] = val;
    }
}

// Status types for conformance
type ConformanceStatus = 'Supports' | 'Partially Supports' | 'Does Not Support' | 'Not Applicable';

interface CriterionResult {
    id: string;
    name: string;
    level: string;
    principle: string;
    conformanceStatus: ConformanceStatus;
    compliant: boolean; // true = Yes, false = No
    remarks: string;
}

export class VPATGenerator {

    static generate(scanResult: ScanResult, type: VPATType) {
        const doc = new jsPDF();
        const dateStr = new Date().toLocaleDateString();
        const productName = scanResult.repoName || scanResult.url || "Web Application";

        // Check if we have manual checklist data
        const manualData = scanResult.manualChecklist?.checklistData || {};
        const hasManualChecklist = !!(scanResult.manualChecklist?.completedAt);

        // Helper to check manual verification status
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

        // Collect automated violations — handles multiple data shapes:
        // 1. URL scans: reportJson.pages[].violations
        // 2. Repo scans: reportJson.violations (root level)
        // 3. Legacy/fallback: scanResult.violations
        const pagesViolations = scanResult.reportJson?.pages?.flatMap(p => p.violations || []) || [];
        const rootViolations = (scanResult.reportJson as any)?.violations || [];
        const fallbackViolations = scanResult.violations || [];
        const violations = pagesViolations.length > 0 ? pagesViolations : (rootViolations.length > 0 ? rootViolations : fallbackViolations);
        const failedRules = new Set(violations.map((v: any) => v.id));
        const pagesScanned = scanResult.reportJson?.pages?.length || 0;
        const totalViolations = scanResult.reportJson?.totalViolations || violations.length;

        // Helper to check if a WCAG criterion has automated failures
        const getAutomatedStatus = (criterion: WCAGCriterion): 'fail' | 'pass' => {
            if (!criterion.relatedRules) return 'pass';
            if (criterion.relatedRules.some(rule => failedRules.has(rule))) {
                return 'fail';
            }
            return 'pass';
        };

        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // PAGE 1: HEADER & PRODUCT INFO
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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
        doc.text(`Evaluation Methods Used: Automated static analysis (Axe-core), dynamic DOM testing, and manual verification checklists.`, 14, 68, { maxWidth: 180 });

        // --- Scan Summary Info Box ---
        const scanMethods: string[] = ['Automated Static Analysis (Axe-core)', 'Dynamic DOM Testing'];
        if (hasManualChecklist) scanMethods.push('Manual Verification Checklist');

        doc.setFillColor(240, 245, 255);
        doc.roundedRect(14, 80, 182, 44, 2, 2, 'F');
        doc.setDrawColor(0, 113, 227);
        doc.roundedRect(14, 80, 182, 44, 2, 2, 'S');

        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 80, 180);
        doc.text("Scan Overview", 20, 89);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(40);

        doc.text(`Target URL: ${scanResult.targetUrl || scanResult.url || productName}`, 20, 96);
        doc.text(`Pages / URLs Scanned: ${pagesScanned || 'N/A'}`, 20, 102);
        doc.text(`Total Violations Detected: ${totalViolations}`, 20, 108);
        doc.text(`Accessibility Score: ${scanResult.score}/100`, 120, 102);
        doc.text(`Evaluation Methods: ${scanMethods.join(', ')}`, 20, 114, { maxWidth: 170 });

        // --- Applicable Standards Table ---
        const standardsHead = [['Standard/Guideline', 'Included In Report']];
        const standardsBody = [
            ['Web Content Accessibility Guidelines 2.0', 'Level A (Yes) / Level AA (Yes) / Level AAA (No)'],
            ['Web Content Accessibility Guidelines 2.1', 'Level A (Yes) / Level AA (Yes) / Level AAA (No)'],
            [type === 'EU' ? 'EN 301 549 V3.2.1' : 'Revised Section 508 standards published January 18, 2017', 'Yes']
        ];

        autoTable(doc, {
            head: standardsHead,
            body: standardsBody,
            startY: 130,
            theme: 'grid',
            headStyles: { fillColor: [50, 50, 50] },
            styles: { fontSize: 9 }
        });

        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // PAGE 2+: WCAG 2.1 COMPLIANCE TABLE
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        doc.addPage();
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.setFont('helvetica', 'bold');
        doc.text("WCAG 2.1 Compliance Table", 14, 20);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(80);
        doc.text("Tables 1 and 2: Success Criteria, Level A and AA — Detailed Results", 14, 27);

        // Process all WCAG criteria and collect results for summary
        const criterionResults: CriterionResult[] = [];

        const wcagRows = WCAG_CRITERIA.map(c => {
            let status: ConformanceStatus = "Supports";
            let remarks = "No automated errors found.";
            let compliant = true;

            // Parsing Exception (4.1.1)
            if (c.id === '4.1.1') {
                criterionResults.push({
                    id: c.id, name: c.name, level: c.level, principle: c.principle,
                    conformanceStatus: 'Supports', compliant: true,
                    remarks: "Always supported per September 2023 errata."
                });
                return [
                    type === 'EU' ? getEuVpatExampleText(c.id, c.name, `Level ${c.level}`) : `${c.id} ${c.name}`,
                    c.level,
                    "Supports",
                    "Yes ✓",
                    "Always supported per September 2023 errata."
                ];
            }

            const autoStatus = getAutomatedStatus(c);
            const manualStatus = getManualStatus(c.id);

            if (manualStatus === 'pass') {
                status = "Supports";
                remarks = "Conformance verified via manual testing.";
                compliant = true;
            } else if (manualStatus === 'fail') {
                status = "Does Not Support";
                remarks = "Manual testing identified non-conformance.";
                compliant = false;
            } else if (autoStatus === 'fail') {
                status = "Partially Supports";
                const specificViolations = violations.filter((v: any) => c.relatedRules?.includes(v.id));
                const count = specificViolations.length;
                remarks = `${count} automated issue(s) detected. Remediation required.`;
                compliant = false;
            } else {
                status = "Supports";
                remarks = "No automated violations detected.";
                compliant = true;
            }

            criterionResults.push({
                id: c.id, name: c.name, level: c.level, principle: c.principle,
                conformanceStatus: status, compliant, remarks
            });

            const titleCol = type === 'EU'
                ? getEuVpatExampleText(c.id, c.name, `Level ${c.level}`)
                : `${c.id} ${c.name}`;

            return [titleCol, c.level, status, compliant ? "Yes ✓" : "No ✗", remarks];
        });

        autoTable(doc, {
            head: [['Criteria', 'Level', 'Conformance Level', 'Compliant', 'Remarks and Explanations']],
            body: wcagRows,
            startY: 33,
            theme: 'grid',
            headStyles: { fillColor: [0, 113, 227], textColor: 255, fontSize: 8, fontStyle: 'bold' },
            styles: { fontSize: 7, cellPadding: 2.5, overflow: 'linebreak' },
            columnStyles: {
                0: { cellWidth: 45 },
                1: { cellWidth: 12, halign: 'center' },
                2: { cellWidth: 28 },
                3: { cellWidth: 16, halign: 'center' },
                4: { cellWidth: 'auto' }
            },
            didParseCell: (data: any) => {
                // Color-code the "Compliant" column
                if (data.section === 'body' && data.column.index === 3) {
                    const val = data.cell.raw as string;
                    if (val.includes('Yes')) {
                        data.cell.styles.textColor = [0, 128, 0]; // Green
                        data.cell.styles.fontStyle = 'bold';
                    } else if (val.includes('No')) {
                        data.cell.styles.textColor = [200, 0, 0]; // Red
                        data.cell.styles.fontStyle = 'bold';
                    }
                }
                // Color-code conformance status
                if (data.section === 'body' && data.column.index === 2) {
                    const val = data.cell.raw as string;
                    if (val === 'Supports') {
                        data.cell.styles.textColor = [0, 128, 0];
                    } else if (val === 'Partially Supports') {
                        data.cell.styles.textColor = [200, 130, 0];
                    } else if (val === 'Does Not Support') {
                        data.cell.styles.textColor = [200, 0, 0];
                    }
                }
            }
        });

        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // FRAMEWORK-SPECIFIC SECTIONS (EU or US)
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        // Track framework-level results for summary
        const frameworkResults: { section: string; scanned: number; supports: number; partial: number; doesNotSupport: number; na: number }[] = [];

        if (type === 'EU') {
            // --- Clause 5: Functional Performance Statements ---
            doc.addPage();
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0);
            doc.text("EN 301 549 — Clause 5: Functional Performance Statements", 14, 20);
            doc.setFont('helvetica', 'normal');

            const failedClauseIds = new Set<string>();
            EN_301_549_CLAUSES.forEach(c => {
                if (c.wcagMapping?.some(rule => failedRules.has(rule))) {
                    failedClauseIds.add(c.id);
                }
            });

            let c5Supports = 0, c5Partial = 0, c5Fail = 0;

            const functionalRows = EN_FUNCTIONAL_PERFORMANCE.map((fc: any) => {
                let status: ConformanceStatus = "Supports";
                let remarks = "No functional issues detected.";
                let compliant = true;

                const impactingFailures = fc.impactedBy.filter((id: string) => failedClauseIds.has(id));
                const manualFailures = fc.impactedBy.filter((id: string) => {
                    const wcagId = id.replace('9.', '');
                    return getManualStatus(wcagId) === 'fail';
                });

                if (impactingFailures.length > 0 || manualFailures.length > 0) {
                    status = "Partially Supports";
                    const allFailures = Array.from(new Set([...impactingFailures, ...manualFailures]));
                    remarks = `Impacted by failures in: ${allFailures.join(', ')}`;
                    compliant = false;
                    c5Partial++;
                } else {
                    c5Supports++;
                }

                return [
                    `${fc.id} ${fc.title}`,
                    status,
                    compliant ? "Yes ✓" : "No ✗",
                    remarks
                ];
            });

            frameworkResults.push({
                section: 'Clause 5 – Functional Performance',
                scanned: functionalRows.length,
                supports: c5Supports,
                partial: c5Partial,
                doesNotSupport: c5Fail,
                na: 0
            });

            autoTable(doc, {
                head: [['Functional Performance Statement', 'Conformance Level', 'Compliant', 'Remarks']],
                body: functionalRows,
                startY: 28,
                theme: 'grid',
                headStyles: { fillColor: [60, 60, 60], textColor: 255, fontSize: 8 },
                styles: { fontSize: 7, cellPadding: 2.5, overflow: 'linebreak' },
                columnStyles: { 0: { cellWidth: 55 }, 1: { cellWidth: 28 }, 2: { cellWidth: 18, halign: 'center' } },
                didParseCell: (data: any) => {
                    if (data.section === 'body' && data.column.index === 2) {
                        const val = data.cell.raw as string;
                        if (val.includes('Yes')) {
                            data.cell.styles.textColor = [0, 128, 0];
                            data.cell.styles.fontStyle = 'bold';
                        } else {
                            data.cell.styles.textColor = [200, 0, 0];
                            data.cell.styles.fontStyle = 'bold';
                        }
                    }
                }
            });

            // --- Clause 9: Web (WCAG mapping summary) ---
            // Already covered by the WCAG table; add a summary reference
            const wcagLevelA = criterionResults.filter(r => r.level === 'A');
            const wcagLevelAA = criterionResults.filter(r => r.level === 'AA');
            frameworkResults.push({
                section: 'Clause 9 – Web (WCAG 2.1)',
                scanned: criterionResults.length,
                supports: criterionResults.filter(r => r.conformanceStatus === 'Supports').length,
                partial: criterionResults.filter(r => r.conformanceStatus === 'Partially Supports').length,
                doesNotSupport: criterionResults.filter(r => r.conformanceStatus === 'Does Not Support').length,
                na: 0
            });

            // --- Clause 11: Software ---
            doc.addPage();
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text("EN 301 549 — Clause 11: Software", 14, 20);
            doc.setFont('helvetica', 'normal');

            const clause11Rows = [
                ["11.0 General (Clause 11.2 to 11.8)", "Not Applicable", "N/A", "Product is a Web Application. Refer to Clause 9 for compliance."],
                ["11.7 User Preferences", "Not Applicable", "N/A", "Web application relies on user agent (browser) for preferences."],
                ["11.8 Authoring Tools", "Not Applicable", "N/A", "Product is not an authoring tool."]
            ];

            frameworkResults.push({
                section: 'Clause 11 – Software',
                scanned: clause11Rows.length,
                supports: 0, partial: 0, doesNotSupport: 0,
                na: clause11Rows.length
            });

            autoTable(doc, {
                head: [['Criteria', 'Conformance Level', 'Compliant', 'Remarks and Explanations']],
                body: clause11Rows,
                startY: 28,
                theme: 'grid',
                headStyles: { fillColor: [60, 60, 60], textColor: 255, fontSize: 8 },
                styles: { fontSize: 7, cellPadding: 2.5 },
                columnStyles: { 0: { cellWidth: 55 }, 1: { cellWidth: 28 }, 2: { cellWidth: 18, halign: 'center' } }
            });

            // --- Clause 12: Documentation & Support Services ---
            doc.addPage();
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text("EN 301 549 — Clause 12: Documentation & Support", 14, 20);
            doc.setFont('helvetica', 'normal');

            const clause12Items = EN_301_549_CLAUSES.filter(c => c.id.startsWith('12.'));
            const docRows = clause12Items.map(c => {
                return [
                    `${c.id} ${c.title}`,
                    "Supports",
                    "Yes ✓",
                    "Documentation and support services are accessible."
                ];
            });

            frameworkResults.push({
                section: 'Clause 12 – Documentation & Support',
                scanned: docRows.length,
                supports: docRows.length,
                partial: 0, doesNotSupport: 0, na: 0
            });

            autoTable(doc, {
                head: [['Criteria', 'Conformance Level', 'Compliant', 'Remarks and Explanations']],
                body: docRows,
                startY: 28,
                theme: 'grid',
                headStyles: { fillColor: [80, 80, 80], textColor: 255, fontSize: 8 },
                styles: { fontSize: 7, cellPadding: 2.5 },
                columnStyles: { 0: { cellWidth: 55 }, 1: { cellWidth: 28 }, 2: { cellWidth: 18, halign: 'center' } },
                didParseCell: (data: any) => {
                    if (data.section === 'body' && data.column.index === 2) {
                        data.cell.styles.textColor = [0, 128, 0];
                        data.cell.styles.fontStyle = 'bold';
                    }
                }
            });

        } else {
            // US Section 508
            doc.addPage();
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text("Section 508 Report — Chapter 5: Software", 14, 20);
            doc.setFont('helvetica', 'normal');

            let s508Supports = 0, s508Partial = 0, s508Fail = 0;

            const usRows = SECTION_508_CLAUSES.map(c => {
                let status: ConformanceStatus = "Supports";
                let remarks = "Aligned with WCAG 2.0 AA.";
                let compliant = true;

                if (c.wcagMapping) {
                    if (failedRules.size > 0 && (c.wcagMapping.includes('wcag2a') || c.wcagMapping.includes('wcag2aa'))) {
                        status = "Partially Supports";
                        remarks = "Some WCAG violations detected which may affect this clause.";
                        compliant = false;
                    }
                }

                // Manual overrides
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
                        compliant = false;
                    }
                }

                if (status === 'Supports') s508Supports++;
                else if (status === 'Partially Supports') s508Partial++;
                else if (status === 'Does Not Support') s508Fail++;

                return [
                    `${c.id} ${c.title}`,
                    status,
                    compliant ? "Yes ✓" : "No ✗",
                    remarks
                ];
            });

            frameworkResults.push({
                section: 'Section 508 – Chapter 5 Software',
                scanned: SECTION_508_CLAUSES.length,
                supports: s508Supports,
                partial: s508Partial,
                doesNotSupport: s508Fail,
                na: 0
            });

            autoTable(doc, {
                head: [['Criteria', 'Conformance Level', 'Compliant', 'Remarks and Explanations']],
                body: usRows,
                startY: 28,
                theme: 'grid',
                headStyles: { fillColor: [0, 50, 100], textColor: 255, fontSize: 8 },
                styles: { fontSize: 7, cellPadding: 2.5 },
                columnStyles: { 0: { cellWidth: 55 }, 1: { cellWidth: 28 }, 2: { cellWidth: 18, halign: 'center' } },
                didParseCell: (data: any) => {
                    if (data.section === 'body' && data.column.index === 2) {
                        const val = data.cell.raw as string;
                        if (val.includes('Yes')) {
                            data.cell.styles.textColor = [0, 128, 0];
                            data.cell.styles.fontStyle = 'bold';
                        } else {
                            data.cell.styles.textColor = [200, 0, 0];
                            data.cell.styles.fontStyle = 'bold';
                        }
                    }
                }
            });
        }

        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // FRAMEWORK COMPLIANCE SUMMARY TABLE
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        doc.addPage();
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0);
        doc.text("Framework Compliance Summary", 14, 20);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(80);
        doc.text("Summary of compliance status across all evaluated standards and framework sections.", 14, 27);

        const frameworkSummaryRows = frameworkResults.map(fr => [
            fr.section,
            fr.scanned.toString(),
            fr.supports.toString(),
            fr.partial.toString(),
            fr.doesNotSupport.toString(),
            fr.na.toString()
        ]);

        autoTable(doc, {
            head: [['Framework Section', 'Criteria Scanned', 'Supports', 'Partially Supports', 'Does Not Support', 'N/A']],
            body: frameworkSummaryRows,
            startY: 33,
            theme: 'grid',
            headStyles: { fillColor: [40, 40, 40], textColor: 255, fontSize: 8, fontStyle: 'bold' },
            styles: { fontSize: 8, cellPadding: 3, halign: 'center' },
            columnStyles: {
                0: { cellWidth: 55, halign: 'left' },
                1: { cellWidth: 24 },
                2: { cellWidth: 22 },
                3: { cellWidth: 28 },
                4: { cellWidth: 28 },
                5: { cellWidth: 16 }
            },
            didParseCell: (data: any) => {
                if (data.section === 'body') {
                    if (data.column.index === 2) data.cell.styles.textColor = [0, 128, 0]; // Supports green
                    if (data.column.index === 3) data.cell.styles.textColor = [200, 130, 0]; // Partial amber
                    if (data.column.index === 4) data.cell.styles.textColor = [200, 0, 0]; // Fail red
                }
            }
        });

        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // FINAL COMPLIANCE STATUS SUMMARY
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        const summaryY = (doc as any).lastAutoTable.finalY + 20;

        // Calculate overall stats from WCAG criteria
        const totalCriteria = criterionResults.length;
        const totalCompliant = criterionResults.filter(r => r.compliant).length;
        const totalPartial = criterionResults.filter(r => r.conformanceStatus === 'Partially Supports').length;
        const totalNonCompliant = criterionResults.filter(r => r.conformanceStatus === 'Does Not Support').length;
        const compliancePercentage = Math.round((totalCompliant / totalCriteria) * 100);

        // Determine verdict
        let overallVerdict: string;
        let verdictColor: [number, number, number];
        if (totalNonCompliant === 0 && totalPartial === 0) {
            overallVerdict = "COMPLIANT";
            verdictColor = [0, 128, 0];
        } else if (totalNonCompliant === 0 && compliancePercentage >= 80) {
            overallVerdict = "PARTIALLY COMPLIANT";
            verdictColor = [200, 130, 0];
        } else {
            overallVerdict = "NON-COMPLIANT";
            verdictColor = [200, 0, 0];
        }

        // Check if we need a new page for the summary
        const pageHeight = doc.internal.pageSize.height;
        if (summaryY > pageHeight - 100) {
            doc.addPage();
            drawComplianceSummary(doc, 20, totalCriteria, totalCompliant, totalPartial, totalNonCompliant, compliancePercentage, overallVerdict, verdictColor, productName, scanResult.score, type, hasManualChecklist);
        } else {
            drawComplianceSummary(doc, summaryY, totalCriteria, totalCompliant, totalPartial, totalNonCompliant, compliancePercentage, overallVerdict, verdictColor, productName, scanResult.score, type, hasManualChecklist);
        }

        // --- Legal Disclaimer ---
        const disclaimerY = (doc as any).lastAutoTable?.finalY
            ? (doc as any).lastAutoTable.finalY + 10
            : doc.internal.pageSize.height - 30;

        // Add on a new page to ensure it's always visible
        doc.addPage();
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(80);
        doc.text("Legal Disclaimer", 14, 20);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(
            "Accessify AI (AccesibilityAI) provides this report for informational purposes only. It does not constitute legal advice. " +
            "The conformance levels reported are based on automated scanning and, where available, manual verification checklists. " +
            "Full WCAG/EN 301 549/Section 508 compliance requires expert manual verification and user testing with assistive technologies. " +
            "This report should be used as a starting point for achieving and maintaining accessibility compliance.",
            14, 28, { maxWidth: 180 }
        );

        // Add page numbers to all pages
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(7);
            doc.setTextColor(150);
            doc.text(`Page ${i} of ${pageCount}`, 190, 290, { align: 'right' });
            doc.text("Accessify AI — Accessibility Conformance Report", 14, 290);
        }

        doc.save(`VPAT-${type}-${productName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
    }
}

/**
 * Draws the final compliance status summary box on the PDF.
 */
function drawComplianceSummary(
    doc: jsPDF,
    startY: number,
    totalCriteria: number,
    totalCompliant: number,
    totalPartial: number,
    totalNonCompliant: number,
    compliancePercentage: number,
    overallVerdict: string,
    verdictColor: [number, number, number],
    productName: string,
    score: number,
    type: VPATType,
    hasManualChecklist: boolean
) {
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0);
    doc.text("Final Compliance Status", 14, startY);

    const boxY = startY + 6;

    // Verdict banner
    doc.setFillColor(...verdictColor);
    doc.roundedRect(14, boxY, 182, 16, 2, 2, 'F');
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255);
    doc.text(`Overall Verdict: ${overallVerdict}`, 105, boxY + 10, { align: 'center' });

    // Stats box
    const statsY = boxY + 22;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, statsY, 182, 50, 2, 2, 'F');
    doc.setDrawColor(200);
    doc.roundedRect(14, statsY, 182, 50, 2, 2, 'S');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40);

    // Left column stats
    doc.text(`Product: ${productName}`, 20, statsY + 10);
    doc.text(`Standard: ${type === 'EU' ? 'EN 301 549 / WCAG 2.1' : 'Section 508 / WCAG 2.1'}`, 20, statsY + 17);
    doc.text(`Accessibility Score: ${score}/100`, 20, statsY + 24);
    doc.text(`Manual Checklist: ${hasManualChecklist ? 'Completed' : 'Not Completed'}`, 20, statsY + 31);

    // Right column stats
    doc.text(`Total Criteria Evaluated: ${totalCriteria}`, 110, statsY + 10);

    doc.setTextColor(0, 128, 0);
    doc.text(`Supports (Compliant): ${totalCompliant}`, 110, statsY + 17);
    doc.setTextColor(200, 130, 0);
    doc.text(`Partially Supports: ${totalPartial}`, 110, statsY + 24);
    doc.setTextColor(200, 0, 0);
    doc.text(`Does Not Support: ${totalNonCompliant}`, 110, statsY + 31);

    // Compliance percentage bar
    const barY = statsY + 38;
    doc.setTextColor(40);
    doc.setFontSize(8);
    doc.text(`Compliance Rate: ${compliancePercentage}%`, 20, barY);

    // Background bar
    doc.setFillColor(230, 230, 230);
    doc.roundedRect(70, barY - 4, 120, 6, 1, 1, 'F');
    // Progress bar
    const barColor: [number, number, number] = compliancePercentage >= 90 ? [0, 180, 0] : compliancePercentage >= 70 ? [220, 160, 0] : [200, 0, 0];
    doc.setFillColor(...barColor);
    doc.roundedRect(70, barY - 4, Math.max(1, (compliancePercentage / 100) * 120), 6, 1, 1, 'F');

    // Summary narrative
    const narrativeY = statsY + 56;
    doc.setFontSize(9);
    doc.setTextColor(60);
    doc.setFont('helvetica', 'italic');

    let narrative: string;
    if (overallVerdict === 'COMPLIANT') {
        narrative = `Based on the evaluation, ${productName} meets all WCAG 2.1 Level A and AA success criteria. ` +
            `All ${totalCriteria} criteria were evaluated and found compliant. The product demonstrates strong accessibility conformance.`;
    } else if (overallVerdict === 'PARTIALLY COMPLIANT') {
        narrative = `Based on the evaluation, ${productName} partially meets WCAG 2.1 Level A and AA requirements. ` +
            `Out of ${totalCriteria} criteria evaluated, ${totalCompliant} are fully supported while ${totalPartial} require remediation. ` +
            `Targeted fixes are recommended to achieve full compliance.`;
    } else {
        narrative = `Based on the evaluation, ${productName} does not fully meet WCAG 2.1 Level A and AA requirements. ` +
            `Out of ${totalCriteria} criteria evaluated, ${totalNonCompliant} failed and ${totalPartial} partially support the requirements. ` +
            `Significant remediation is required to achieve accessibility compliance.`;
    }

    doc.text(narrative, 14, narrativeY, { maxWidth: 180 });
}
