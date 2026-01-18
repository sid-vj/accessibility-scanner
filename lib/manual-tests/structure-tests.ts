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

export async function testMultipleWays(page: Page): Promise<TestResult> {
    try {
        const mechanisms = await page.evaluate(() => {
            const found: string[] = [];

            // 1. Check for Site Search
            if (document.querySelector('input[type="search"], [role="search"] input, form[role="search"]')) {
                found.push('Site Search');
            }

            // 2. Check for Navigation Check (Menu)
            if (document.querySelectorAll('nav, [role="navigation"]').length > 0) {
                found.push('Navigation Menu');
            }

            // 3. Check for Sitemap link (usually in footer)
            const links = Array.from(document.querySelectorAll('a'));
            if (links.some(a => a.innerText.toLowerCase().includes('sitemap'))) {
                found.push('Sitemap');
            }

            // 4. Check for "Table of Contents" or similar internal nav
            if (document.querySelector('aside, .toc, .table-of-contents')) {
                found.push('Table of Contents');
            }

            return found;
        });

        if (mechanisms.length >= 2) {
            return {
                id: 'multipleWays',
                name: 'Multiple ways to locate pages (WCAG 2.4.5)',
                category: 'contentFocus', // or navigation
                status: 'pass',
                automationAccuracy: 90,
                details: `Found multiple ways to navigate: ${mechanisms.join(', ')}.`,
                humanVerificationNeeded: false
            };
        } else if (mechanisms.length === 1) {
            return {
                id: 'multipleWays',
                name: 'Multiple ways to locate pages (WCAG 2.4.5)',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 85,
                details: `Only found one navigation method: ${mechanisms[0]}. WCAG 2.4.5 requires at least two (e.g. Nav + Search, or Nav + Sitemap).`,
                humanVerificationNeeded: true
            };
        } else {
            return {
                id: 'multipleWays',
                name: 'Multiple ways to locate pages (WCAG 2.4.5)',
                category: 'contentFocus',
                status: 'fail',
                automationAccuracy: 85,
                details: 'Could not detect standard navigation mechanisms (Menu, Search, Sitemap).',
                humanVerificationNeeded: true
            };
        }

    } catch (error) {
        return {
            id: 'multipleWays',
            name: 'Multiple ways to locate pages',
            category: 'contentFocus',
            status: 'unable',
            automationAccuracy: 85,
            details: `Error: ${error}`,
            humanVerificationNeeded: true
        };
    }
}
