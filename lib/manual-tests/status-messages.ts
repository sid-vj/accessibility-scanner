/**
 * WCAG 2.1 - Status Messages (AA)
 * SC 4.1.3
 * 
 * Objective: In content implemented using markup languages, status messages can be programmatically 
 * determined through role or properties such that they can be presented to the user by assistive 
 * technologies without receiving focus.
 * 
 * Approach:
 * 1. Identify interactive controls (Buttons mainly: Submit, Search, Apply).
 * 2. Click them.
 * 3. Observe DOM for ~500-1000ms.
 * 4. Check if a new element appears or text updates in an element with:
 *    - role="status"
 *    - role="alert"
 *    - aria-live="polite" / "assertive"
 * 5. If visual visible message appears BUT no live region -> FAIL.
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function testStatusMessages(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        // Find candidate buttons that look like they trigger updates
        // Avoid navigation links, look for buttons inside forms or with specific text
        const buttons = await page.$$('button[type="submit"], button:has-text("Search"), button:has-text("Filter"), button:has-text("Update"), button:has-text("Save")');

        if (buttons.length === 0) {
            return {
                id: 'statusMessages',
                name: 'Status messages are identified (WCAG 2.1)',
                category: 'assistiveTech', // Screen reader related
                status: 'pass', // N/A
                automationAccuracy: 60,
                details: 'No common action buttons found to trigger status messages.',
                humanVerificationNeeded: false
            };
        }

        // Test only the first pertinent button to avoid chaos
        const targetBtn = buttons[0];

        // Setup MutationObserver before click
        const observation = await page.evaluate(async (btn: HTMLElement) => {
            return new Promise((resolve) => {
                const changes: { type: string, text: string, isLive: boolean, role: string | null }[] = [];

                const observer = new MutationObserver((mutations) => {
                    for (const mut of mutations) {
                        if (mut.type === 'childList') {
                            mut.addedNodes.forEach((node) => {
                                if (node.nodeType === Node.ELEMENT_NODE) {
                                    const el = node as HTMLElement;
                                    const text = el.textContent?.trim();
                                    if (text && text.length > 3) {
                                        const role = el.getAttribute('role');
                                        const live = el.getAttribute('aria-live');
                                        changes.push({
                                            type: 'added',
                                            text: text.substring(0, 50),
                                            isLive: !!(role === 'status' || role === 'alert' || live),
                                            role: role || live || 'none'
                                        });
                                    }
                                }
                            });
                        } else if (mut.type === 'characterData') {
                            const el = mut.target.parentElement;
                            if (el) {
                                const role = el.getAttribute('role');
                                const live = el.getAttribute('aria-live');
                                changes.push({
                                    type: 'updated',
                                    text: mut.target.textContent?.substring(0, 50) || '',
                                    isLive: !!(role === 'status' || role === 'alert' || live),
                                    role: role || live || 'none'
                                });
                            }
                        }
                    }
                });

                observer.observe(document.body, { childList: true, subtree: true, characterData: true });

                // Click safely
                btn.click();

                // Wait 1s
                setTimeout(() => {
                    observer.disconnect();
                    resolve(changes);
                }, 1000);
            });
        }, targetBtn as any); // Cast to any to avoid ElementHandle issues

        // Analyze results
        // CASTING: observation is unknown from evaluate, cast to array
        const changes = observation as { type: string, text: string, isLive: boolean, role: string | null }[];

        let failedMessages = 0;

        for (const change of changes) {
            // Heuristic: If it looks like a status message ("Saved", "Error", "Results updated")
            // and NOT live -> FAIL.

            const islikelyStatus = /saved|updated|error|success|results|found/i.test(change.text);

            if (islikelyStatus && !change.isLive) {
                failedMessages++;
                evidence.push(`Message appeared: "${change.text}" but container had no live region attributes.`);
            }
        }

        if (failedMessages > 0) {
            return {
                id: 'statusMessages',
                name: 'Status messages are identified (WCAG 2.1)',
                category: 'assistiveTech',
                status: 'fail',
                automationAccuracy: 60,
                details: `Detected ${failedMessages} visual status updates that were not marked as live regions.`,
                evidence: evidence,
                humanVerificationNeeded: true
            };
        }

        if (changes.length > 0) {
            return {
                id: 'statusMessages',
                name: 'Status messages are identified (WCAG 2.1)',
                category: 'assistiveTech',
                status: 'pass',
                automationAccuracy: 70,
                details: `Detected ${changes.length} updates. Relevant ones appear to use live regions or weren't flagged as obvious failures.`,
                humanVerificationNeeded: true
            };
        }

        return {
            id: 'statusMessages',
            name: 'Status messages are identified (WCAG 2.1)',
            category: 'assistiveTech',
            status: 'unable', // Didn't trigger changes
            automationAccuracy: 60,
            details: 'Action triggered no detectable DOM updates.',
            humanVerificationNeeded: true
        };

    } catch (error) {
        return {
            id: 'statusMessages',
            name: 'Status messages are identified (WCAG 2.1)',
            category: 'assistiveTech',
            status: 'unable',
            automationAccuracy: 60,
            details: `Error testing status messages: ${error}`,
            humanVerificationNeeded: true
        };
    }
}
