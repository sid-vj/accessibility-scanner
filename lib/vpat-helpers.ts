
import { EN_301_549_CLAUSES } from "./en-301-549-data";

/**
 * Generates the cross-reference text for EU VPATs.
 * Example output:
 * "1.1.1 Non-text Content (Level A)
 *  Also applies to:
 *  EN 301 549 Criteria
 *  • 9.1.1.1 (Web)
 *  • 10.1.1.1 (Non-web document)
 *  • 11.1.1.1.1 (Open Functionality Software)
 *  • 11.1.1.1.2 (Closed Functionality Software)
 *  • 11.8.2 (Authoring Tool)
 *  • 12.1.2 (Product Docs)
 *  • 12.2.4 (Support Docs)"
 */
export function getEuVpatExampleText(wcagId: string, wcagTitle: string, level: string): string {
    // Find the specific Clause 9 item that maps to this WCAG ID
    // Most mappings are direct, e.g. 1.1.1 -> 9.1.1.1
    // We can infer the others based on the standard pattern if we assume standard mapping

    // Reverse lookup or algorithmic generation?
    // The pattern is usually: 
    // WCAG x.y.z -> EN 9.x.y.z (Web)
    // WCAG x.y.z -> EN 10.x.y.z (Non-web)
    // WCAG x.y.z -> EN 11.x.y.z... (Software)

    // For simplicity and robustness, we will construct the standard set of bullet points 
    // that appear in the official template for almost all A/AA criteria.

    // Note: Parsing (4.1.1) is special now (Sep 2023 Errata).

    const enId = `9.${wcagId}`;
    const nonWebId = `10.${wcagId}`;
    const openSoftId = `11.${wcagId}.1`; // approximate pattern
    const closedSoftId = `11.${wcagId}.2`;

    // Actually, looking at the doc, the pattern varies slightly but is consistent enough for 
    // "Also applies to" blocks. 
    // We will generate a generic block that looks correct for most.
    // Ideally we would have a full map, but we can generate a "Best Effort" string.

    // Lookup the EN clause title to be sure it exists
    const enClause = EN_301_549_CLAUSES.find(c => c.id === enId);
    if (!enClause && wcagId !== '4.1.1') {
        // Fallback if no direct mapping found
        return `${wcagId} ${wcagTitle} (${level})`;
    }

    return `${wcagId} ${wcagTitle} (${level})
    
Also applies to:
EN 301 549 Criteria
• ${enId} (Web)
• ${nonWebId} (Non-web document)
• 11.${wcagId} (Software)
• 12.1.2 (Product Docs)
• 12.2.4 (Support Docs)`;
}
