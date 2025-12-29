/**
 * WCAG 2.1 - Info and Relationships (A)
 * SC 1.3.1
 * 
 * Objective: Information, structure, and relationships conveyed through presentation
 * can be programmatically determined.
 * 
 * Focus:
 * 1. Landmarks (Main, Nav, Footer presence)
 * 2. List Structure (ul/ol only contain li)
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function testLandmarks(page: Page): Promise<TestResult> {
    const evidence: string[] = [];

    try {
        const landmarkRoles = ['main', 'navigation', 'contentinfo', 'banner', 'search', 'complementary'];
        const foundLandmarks = await page.evaluate((roles) => {
            const found: string[] = [];
            roles.forEach(role => {
                if (document.querySelector(`[role="${role}"]`) ||
                    (role === 'main' && document.querySelector('main')) ||
                    (role === 'navigation' && document.querySelector('nav')) ||
                    (role === 'contentinfo' && document.querySelector('footer')) ||
                    (role === 'banner' && document.querySelector('header'))) {
                    found.push(role);
                }
            });
            return found;
        }, landmarkRoles);

        if (!foundLandmarks.includes('main')) {
            evidence.push('Missing <main> or role="main" landmark.');
        }

        if (foundLandmarks.length < 2) {
            // Most pages should have at least main + banner/nav/footer
            evidence.push(`Only found ${foundLandmarks.length} landmarks (${foundLandmarks.join(', ')}). Page structure might be poor.`);
        }

        if (evidence.length > 0) {
            return {
                id: 'landmarkStructure',
                name: 'Page uses landmarks (WCAG 1.3.1)',
                category: 'contentFocus',
                status: 'partial',
                automationAccuracy: 80,
                details: 'Page structure lacks standard landmarks.',
                evidence: evidence,
                humanVerificationNeeded: false
            };
        }

        return {
            id: 'landmarkStructure',
            name: 'Page uses landmarks (WCAG 1.3.1)',
            category: 'contentFocus',
            status: 'pass',
            automationAccuracy: 90,
            details: `Found landmarks: ${foundLandmarks.join(', ')}.`,
            humanVerificationNeeded: false
        };

    } catch (error) {
        return {
            id: 'landmarkStructure',
            name: 'Page uses landmarks',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 80,
            details: `Error: ${error}`,
            humanVerificationNeeded: true
        };
    }
}

export async function testListStructure(page: Page): Promise<TestResult> {
    try {
        const invalidLists = await page.evaluate(() => {
            let invalidCount = 0;
            const issues: string[] = [];
            document.querySelectorAll('ul, ol').forEach(list => {
                // Check direct children
                let hasBadChild = false;
                Array.from(list.children).forEach(child => {
                    if (child.tagName !== 'LI' && child.tagName !== 'SCRIPT' && child.tagName !== 'TEMPLATE') {
                        hasBadChild = true;
                    }
                });
                if (hasBadChild) {
                    invalidCount++;
                    issues.push(`List <${list.tagName.toLowerCase()}> contains non-<li> elements.`);
                }
            });
            return issues;
        });

        if (invalidLists.length > 0) {
            return {
                id: 'listStructure',
                name: 'Lists contain only valid items (WCAG 1.3.1)',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 100,
                details: `Found ${invalidLists.length} lists with invalid children.`,
                evidence: invalidLists,
                humanVerificationNeeded: false
            };
        }

        return {
            id: 'listStructure',
            name: 'Lists contain only valid items (WCAG 1.3.1)',
            category: 'contentFocus',
            status: 'pass',
            automationAccuracy: 100,
            details: 'All lists checked contain only <li> elements.',
            humanVerificationNeeded: false
        };

    } catch (error) {
        return {
            id: 'listStructure',
            name: 'Lists contain only valid items',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 100,
            details: `Error: ${error}`,
            humanVerificationNeeded: true
        };
    }
}
