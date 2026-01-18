
import { WCAG_CRITERIA } from './wcag-data';
import { SECTION_508_CLAUSES } from './section-508-data';
import { EN_301_549_CLAUSES } from './en-301-549-data';
import { ClipboardCheck, Keyboard, Volume2, Mic, Eye, CheckCircle2, Zap, Bot } from 'lucide-react';
import React from 'react';

// Define types for the checklist structure
export interface ChecklistItem {
    id: string;
    label: string;
    description: string;
    wcagId?: string;
    minVersion?: string;
    guidance: string;
    standard?: 'WCAG' | 'EN 301 549' | 'Section 508';
}

export interface ChecklistCategory {
    id: string;
    title: string;
    icon: any; // Using any for ReactNode to avoid complex type issues in utility
    items: ChecklistItem[];
}

// Base WCAG Checklist (The "Standard" Checklist)
// These are items that generally require manual verification across all web standards
const BASE_WCAG_CHECKLIST: ChecklistCategory[] = [
    {
        id: 'keyboardNavigation',
        title: 'Keyboard & Focus Navigation',
        icon: 'Keyboard',
        items: [
            { id: 'tabOrder', label: 'Logical tab order', description: 'Tab order follows visual layout', wcagId: '2.4.3', minVersion: '2.0', guidance: 'Press Tab repeatedly to navigate through the page. Ensure focus moves logically from top-to-bottom, left-to-right (in LTR), matching the visual layout.', standard: 'WCAG' },
            { id: 'focusVisible', label: 'Focus indicator visible', description: 'Clearly visible on all interactive elements', wcagId: '2.4.7', minVersion: '2.0', guidance: 'Tab through all interactive elements (links, buttons, inputs). Verify that a visible outline or focus style appears on the element currently in focus.', standard: 'WCAG' },
            { id: 'noKeyboardTraps', label: 'No keyboard traps', description: 'Focus never gets stuck in an element', wcagId: '2.1.2', minVersion: '2.0', guidance: 'Navigate into complex widgets (like video players or code editors). Ensure you can navigate OUT using only the keyboard (usually Tab, Shift+Tab, or Esc).', standard: 'WCAG' },
            { id: 'skipLinks', label: 'Skip to content links', description: 'Mechanism to bypass repeated blocks exists', wcagId: '2.4.1', minVersion: '2.0', guidance: 'Press Tab immediately after page load. A "Skip to Main Content" link should appear. Activate it and ensure focus moves to the main content area.', standard: 'WCAG' },
            { id: 'modalFocusTrap', label: 'Modal focus management', description: 'Focus stays within open modals', wcagId: '2.4.3', minVersion: '2.0', guidance: 'Open a modal dialog. Tab through its content. Focus should cycle ONLY within the modal and not leak to the background page. Closing it should return focus to the trigger.', standard: 'WCAG' },
        ],
    },
    {
        id: 'screenReader',
        title: 'Screen Reader & Semantics',
        icon: 'Volume2',
        items: [
            { id: 'pageTitle', label: 'Page title is meaningful', description: 'Describes topic or purpose', wcagId: '2.4.2', minVersion: '2.0', guidance: 'Check the browser tab title. It should uniquely describe the current page and its purpose (e.g., "Checkout - StoreName" rather than just "StoreName").', standard: 'WCAG' },
            { id: 'headingStructure', label: 'Logical heading hierarchy', description: 'H1-H6 follow visual structure', wcagId: '1.3.1', minVersion: '2.0', guidance: 'Use a headings map extension or inspect source. Ensure H1 is the main title, followed by H2s for sections, H3s for subsections, without skipping levels.', standard: 'WCAG' },
            { id: 'formLabels', label: 'Forms have accessible names', description: 'Labels or aria-label present', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Ensure every input field has a visible <label> linked via "for/id", or has a descriptive "aria-label" if a visible label is not design-appropriate.', standard: 'WCAG' },
            { id: 'errorAnnouncements', label: 'Errors are announced', description: 'Alert roles or live regions used', wcagId: '4.1.3', minVersion: '2.1', guidance: 'Trigger a form validation error. Listen with a screen reader (or check for role="alert"). The error message should be announced immediately without moving focus manually.', standard: 'WCAG' },
            { id: 'liveRegions', label: 'Dynamic content announced', description: 'Live regions for updates', wcagId: '4.1.3', minVersion: '2.1', guidance: 'Perform actions that update content (like filtering a list). Ensure the update (e.g., "5 results found") is announced by a screen reader using aria-live regions.', standard: 'WCAG' },
        ],
    },
    {
        id: 'visual',
        title: 'Visual & Perceptual',
        icon: 'Eye',
        items: [
            { id: 'colorDependence', label: 'No color-only info', description: 'Information not conveyed by color alone', wcagId: '1.4.1', minVersion: '2.0', guidance: 'View the page in grayscale. Ensure links are distinguishable (underlines) and error states/charts are understandable without color capability.', standard: 'WCAG' },
            { id: 'textContrast', label: 'Sufficient text contrast', description: 'Ratio meets 4.5:1 (AA)', wcagId: '1.4.3', minVersion: '2.0', guidance: 'Use a color picker tool to sample text and background colors. Ensure regular text has a 4.5:1 ratio and large text has 3:1.', standard: 'WCAG' },
            { id: 'errorVisuals', label: 'Error states visible', description: 'Errors clearly distinguished visually', wcagId: '1.4.1', minVersion: '2.0', guidance: 'Submit an empty form. Ensure error fields have visual indicators (thick borders, icons) in addition to just red color.', standard: 'WCAG' },
            { id: 'placeholderLabel', label: 'Placeholders not used as labels', description: 'Real labels present', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Check form fields. If you type in a field and the "label" disappears, it was a placeholder. Ensure persistent labels exist outside the field.', standard: 'WCAG' },
        ],
    },
    {
        id: 'reflow',
        title: 'Reflow & Zoom',
        icon: 'Zap',
        items: [
            { id: 'zoom200', label: 'Usable at 200% zoom', description: 'No loss of functionality', wcagId: '1.4.4', minVersion: '2.0', guidance: 'Set browser zoom to 200%. navigate the site. Ensure no text overlaps, functionality is not hidden, and horizontal scrolling is not required for reading text.', standard: 'WCAG' },
            { id: 'reflow320', label: 'Reflows at 320px', description: 'No horizontal scrolling (except maps/diagrams)', wcagId: '1.4.10', minVersion: '2.1', guidance: 'Set browser viewport width to 320px (or roughly 400% zoom). content should stack vertically. Horizontal scrolling should not be needed to read sentences.', standard: 'WCAG' },
        ],
    },
    {
        id: 'motion',
        title: 'Motion & Sensory',
        icon: 'Zap',
        items: [
            { id: 'reduceMotion', label: 'Respects reduced motion', description: 'Animations disabled/simplified', wcagId: '2.3.3', minVersion: '2.2', guidance: 'Enable "prefers-reduced-motion" in OS settings. Reload. Animations should be disabled or replaced with simple fades.', standard: 'WCAG' },
            { id: 'autoPlay', label: 'Auto-play can be paused', description: 'Controls for moving content', wcagId: '2.2.2', minVersion: '2.0', guidance: 'If there are carousels or auto-playing videos, ensure there is a clearly visible Pause or Stop button to halt the motion.', standard: 'WCAG' },
        ],
    },
    {
        id: 'forms',
        title: 'Forms & Error Prevention',
        icon: 'ClipboardCheck',
        items: [
            { id: 'formInstructions', label: 'Instructions provided', description: 'Clear guidance before inputs', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Check complex fields (date formats, passwords). Explicit instructions (e.g., "DD/MM/YYYY") should be visible before typing.', standard: 'WCAG' },
            { id: 'requiredFields', label: 'Required fields indicated', description: 'Visible and programmatic indicator', wcagId: '3.3.2', minVersion: '2.0', guidance: 'Required fields should be visually distinct (e.g., "*") and programmatically marked (required attribute or aria-required="true").', standard: 'WCAG' },
            { id: 'errorAssociation', label: 'Errors linked to fields', description: 'Aria-describedby used', wcagId: '3.3.1', minVersion: '2.0', guidance: 'Inspect an error message HTML. It should have an ID, and the input field should point to it via "aria-describedby".', standard: 'WCAG' },
            { id: 'reviewData', label: 'Review before submit', description: 'For critical transactions', wcagId: '3.3.4', minVersion: '2.0', guidance: 'For financial/legal submissions, ensure a confirmation step exists allowing the user to review and correct data before final commitment.', standard: 'WCAG' },
        ],
    },
    {
        id: 'timing',
        title: 'Timing & Interruptions',
        icon: 'Bot',
        items: [
            { id: 'sessionTimeout', label: 'Session timeout warning', description: 'User warned before data loss', wcagId: '2.2.1', minVersion: '2.0', guidance: 'Wait for a session timeout. A warning dialog should appear beforehand, offering a way to extend the session (e.g., "Press any key to continue").', standard: 'WCAG' },
        ],
    },
    {
        id: 'pointer',
        title: 'Pointer & Touch',
        icon: 'CheckCircle2',
        items: [
            { id: 'touchTargets', label: 'Touch targets > 24px', description: 'Adequate size for tapping', wcagId: '2.5.8', minVersion: '2.2', guidance: 'Measure clickable elements. They should be at least 24x24 px, or have sufficient spacing so a finger tap does not accidental hit adjacent targets.', standard: 'WCAG' },
        ],
    },
    {
        id: 'cognitive',
        title: 'Cognitive & Predictability',
        icon: 'Bot',
        items: [
            { id: 'consistentNav', label: 'Consistent navigation', description: 'Same order across pages', wcagId: '3.2.3', minVersion: '2.0', guidance: 'Visit multiple pages. Ensure the header, navigation menu, and search bar appear in the same relative location and order on each page.', standard: 'WCAG' },
        ],
    },
    {
        id: 'media',
        title: 'Media Content',
        icon: 'Volume2',
        items: [
            { id: 'mediaCaptions', label: 'Captions provided', description: 'For all pre-recorded video', wcagId: '1.2.2', minVersion: '2.0', guidance: 'Play videos with audio. Turn on captions (CC). Verify they are synchronized, accurate, and identify speakers/sounds.', standard: 'WCAG' },
        ],
    },
    {
        id: 'assistiveTech',
        title: 'Assistive Tech (Voice/Zoom)',
        icon: 'Mic',
        items: [
            { id: 'voiceControl', label: 'Voice control labels', description: 'Visual text in accessible name', wcagId: '2.5.3', minVersion: '2.1', guidance: 'Use Voice Access or try to match the button text. The programmatic accessible name (aria-label) must start with the same text as the visual label.', standard: 'WCAG' },
        ],
    },
    {
        id: 'taskFlow',
        title: 'Task Flows',
        icon: 'ClipboardCheck',
        items: [
            { id: 'criticalFlows', label: 'Critical flows work', description: 'Signup, checkout, etc. tested', wcagId: 'N/A', minVersion: '2.0', guidance: 'Manually complete the primary goals of the site (Buy a product, Sign up, Search). Ensure no barriers exist for keyboard-only or screen reader users.', standard: 'WCAG' },
        ],
    },
];

export function generateChecklist(standards: string[] = []): ChecklistCategory[] {
    // Clone base items deep enough to be safe
    const checklist = JSON.parse(JSON.stringify(BASE_WCAG_CHECKLIST));

    const isEuCompliance = standards.includes('eu-compliance') || standards.includes('EN301549');
    const isUsCompliance = standards.includes('us-compliance') || standards.includes('Section508');

    // --- EU EN 301 549 Additions ---
    if (isEuCompliance) {
        // Collect manual checks from EN data
        const manualEnClauses = EN_301_549_CLAUSES.filter(
            c => (c.type === 'manual' || c.classification === 'Manual-Only' || c.classification === 'Process-Based') && c.webApplicable
        );

        if (manualEnClauses.length > 0) {
            const enCategory: ChecklistCategory = {
                id: 'en301549',
                title: 'EN 301 549 Specifics (EU)',
                icon: 'Globe',
                items: []
            };

            manualEnClauses.forEach(clause => {
                // Determine if this clause is already covered mostly by WCAG
                // If it is WCAG-Inherited map, we might skip it unless it's explicitly manual
                // But for explicit "manual" type clauses, we add them.

                enCategory.items.push({
                    id: `en-${clause.id}`,
                    label: `${clause.id} ${clause.title}`,
                    description: clause.description,
                    wcagId: clause.wcagMapping?.[0] || clause.id, // Use first mapping or ID
                    guidance: clause.requiredManualCheck || 'Verify compliance with EN 301 549 requirements.',
                    standard: 'EN 301 549'
                });
            });

            checklist.push(enCategory);
        }
    }

    // --- US Section 508 Additions ---
    if (isUsCompliance) {
        const manual508Clauses = SECTION_508_CLAUSES.filter(c => c.manualCheckGuidance);

        if (manual508Clauses.length > 0) {
            const usCategory: ChecklistCategory = {
                id: 'section508',
                title: 'Section 508 Specifics (US)',
                icon: 'Globe',
                items: []
            };

            manual508Clauses.forEach(clause => {
                usCategory.items.push({
                    id: `us-${clause.id}`,
                    label: `${clause.id} ${clause.title}`,
                    description: clause.description,
                    wcagId: clause.id,
                    guidance: clause.manualCheckGuidance || 'Verify compliance with Section 508.',
                    standard: 'Section 508'
                });
            });

            checklist.push(usCategory);
        }
    }

    return checklist;
}
