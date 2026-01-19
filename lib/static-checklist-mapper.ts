
import { ChecklistCategory, ChecklistItem } from './checklist-generator';

interface AutomatedResult {
    status: 'pass' | 'fail' | 'partial' | 'unable';
    details: string;
    automationAccuracy: number;
}

export interface AutomatedResults {
    [testId: string]: AutomatedResult;
}

// List of WCAG criteria that our Source Analyzer covers reliably enough
// to issue a "Pass" if no violations are found.
const STATIC_CHECKABLE_WCAG_IDS = [
    '1.1.1', // Non-text Content (img alt, etc)
    '1.3.1', // Info and Relationships (headings, labels, tables)
    '2.4.1', // Bypass Blocks (skip links, frame titles)
    '2.4.2', // Page Titled
    '2.4.4', // Link Purpose (link-name)
    '3.1.1', // Language of Page
    '3.3.2', // Labels or Instructions (form labels)
    '4.1.1', // Parsing (duplicate ids)
    '4.1.2', // Name, Role, Value (button-name, aria roles)
    '1.4.4', // Resize text (meta-viewport)
    '2.2.2', // Pause, Stop, Hide (marquee, blink)
];

/**
 * Maps static analysis violations to checklist items.
 * 
 * Logic:
 * 1. Fail: If violations exist for the item's WCAG ID.
 * 2. Pass: If NO violations exist AND the WCAG ID is in our "Static Checkable" list.
 * 3. Unable: If it's not in our static checkable list (requires runtime/human check).
 */
export function mapStaticViolationsToChecklist(
    violations: any[],
    checklistCategories: ChecklistCategory[]
): AutomatedResults {
    const results: AutomatedResults = {};

    // Helper to find violations for a specific WCAG ID
    const findViolationsForWcag = (wcagId: string) => {
        return violations.filter(v =>
            v.wcagCriteria?.includes(wcagId) ||
            (v.tags && v.tags.some((t: string) => t.includes(wcagId.replace(/\./g, ''))))
        );
    };

    checklistCategories.forEach(category => {
        category.items.forEach(item => {
            if (!item.wcagId) {
                results[item.id] = {
                    status: 'unable',
                    details: 'No WCAG mapping available for this check.',
                    automationAccuracy: 0
                };
                return;
            }

            const associatedViolations = findViolationsForWcag(item.wcagId);

            if (associatedViolations.length > 0) {
                // FAIL: Violations found
                results[item.id] = {
                    status: 'fail',
                    details: `Found ${associatedViolations.reduce((acc: number, v: any) => acc + (v.nodes?.length || 0), 0)} instances in code.`,
                    automationAccuracy: 100 // High confidence in a fail from static analysis
                };
            } else if (STATIC_CHECKABLE_WCAG_IDS.includes(item.wcagId)) {
                // PASS: No violations + Statically Checkable
                results[item.id] = {
                    status: 'pass',
                    details: 'No static violations found in codebase.',
                    automationAccuracy: 80 // Moderate confidence (runtime issues might still exist)
                };
            } else {
                // UNABLE: Manual verification required
                results[item.id] = {
                    status: 'unable',
                    details: 'Requires manual verification (runtime behavior).',
                    automationAccuracy: 0
                };
            }
        });
    });

    return results;
}
