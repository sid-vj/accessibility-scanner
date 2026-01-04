export type EnClassification =
    | 'WCAG-Inherited'     // Fully covered by WCAG 2.2
    | 'WCAG-Extended'      // WCAG + specific EN constraints
    | 'Non-WCAG'           // Functional/UX requirements not in WCAG
    | 'Process-Based'      // Documentation, support, help
    | 'Manual-Only';       // Cannot be automated

export type EnscanLayer =
    | 1 // Baseline WCAG Ingestion
    | 2 // Structural & Code Logic
    | 3 // Functional User Flow
    | 4 // Semantic & Cognitive (AI)
    | 5; // Manual Verification

export type EnRiskLevel = 'critical' | 'high' | 'medium' | 'low';

export interface EnClauseDefinition {
    id: string;
    title: string;
    description: string;
    classification: EnClassification;
    layer: EnscanLayer;
    wcagMapping?: string[];
    riskLevel: EnRiskLevel;
    requiredManualCheck?: string;
}

export const EN_301_549_DEFINITIONS: EnClauseDefinition[] = [
    // =========================================================================
    // EN Chapter 5: Generic Requirements
    // =========================================================================
    {
        id: "5.3",
        title: "Biometrics",
        description: "Where biometric identification is used, at least one other identification method shall be provided.",
        classification: "Non-WCAG",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Verify an alternative login method (e.g., password) exists if biometric (FaceID/WebAuthn) is used."
    },
    {
        id: "5.4",
        title: "Preservation of Accessibility Information",
        description: "Information provided for accessibility shall be preserved during content conversion.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Verify export formats (e.g., Save as PDF) maintain tags."
    },

    // =========================================================================
    // EN Chapter 9.1: Perceivable
    // =========================================================================
    {
        id: "9.1.1.1",
        title: "Non-text Content",
        description: "All non-text content checking (images, controls) must have text alternatives.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["image-alt", "area-alt", "input-image-alt", "object-alt", "role-img-alt", "svg-img-alt"],
        riskLevel: "high"
    },
    {
        id: "9.1.2.1",
        title: "Audio-only and Video-only (Prerecorded)",
        description: "Alternatives for time-based media.",
        classification: "Manual-Only",
        layer: 5,
        wcagMapping: ["audio-caption", "video-caption"],
        riskLevel: "medium",
        requiredManualCheck: "Verify media transcripts and descriptions exist."
    },
    {
        id: "9.1.2.2",
        title: "Captions (Prerecorded)",
        description: "Captions are provided for all prerecorded audio content in synchronized media.",
        classification: "Manual-Only", // Automated can check track presence but not accuracy
        layer: 5,
        wcagMapping: ["video-caption"],
        riskLevel: "high",
        requiredManualCheck: "Verify accuracy of captions."
    },
    {
        id: "9.1.2.3",
        title: "Audio Description or Media Alternative (Prerecorded)",
        description: "Alternative for time-based media or audio description is provided.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Check for AD track or transcript."
    },
    {
        id: "9.1.2.4",
        title: "Captions (Live)",
        description: "Captions are provided for all live audio content in synchronized media.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Verify live captioning availability."
    },
    {
        id: "9.1.2.5",
        title: "Audio Description (Prerecorded)",
        description: "Audio description is provided for all prerecorded video content in synchronized media.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Verify audio description track."
    },
    {
        id: "9.1.3.1",
        title: "Info and Relationships",
        description: "Information, structure, and relationships conveyed through presentation can be programmatically determined.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["list", "dlitem", "definition-list", "p-as-heading", "label", "aria-allowed-attr"],
        riskLevel: "high"
    },
    {
        id: "9.1.3.2",
        title: "Meaningful Sequence",
        description: "When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Verify CSS layout (flex/grid) matches DOM order."
    },
    {
        id: "9.1.3.3",
        title: "Sensory Characteristics",
        description: "Instructions provided for understanding and operating content do not rely solely on sensory characteristics (shape, size, visual location, orientation, or sound).",
        classification: "Manual-Only",
        layer: 4, // Semantic check
        riskLevel: "medium",
        requiredManualCheck: "Review instructions for 'click the green button' or 'on the right'."
    },
    {
        id: "9.1.3.4",
        title: "Orientation",
        description: "Content does not restrict its view and operation to a single display orientation, such as portrait or landscape.",
        classification: "WCAG-Inherited",
        layer: 2, // CSS check
        wcagMapping: ["css-orientation-lock"],
        riskLevel: "medium"
    },
    {
        id: "9.1.3.5",
        title: "Identify Input Purpose",
        description: "The purpose of each input field collecting information about the user can be programmatically determined.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["autocomplete-valid"],
        riskLevel: "high"
    },
    {
        id: "9.1.4.1",
        title: "Use of Color",
        description: "Color is not used as the only visual means of conveying information.",
        classification: "Manual-Only",
        layer: 5,
        wcagMapping: ["link-in-text-block"], // Partial
        riskLevel: "high",
        requiredManualCheck: "Verify error states and charts rely on more than just color."
    },
    {
        id: "9.1.4.2",
        title: "Audio Control",
        description: "If any audio on a Web page plays automatically for more than 3 seconds, either a mechanism is available to pause or stop the audio.",
        classification: "Manual-Only",
        layer: 3,
        riskLevel: "medium",
        requiredManualCheck: "Check for auto-playing media and stop controls."
    },
    {
        id: "9.1.4.3",
        title: "Contrast (Minimum)",
        description: "The visual presentation of text and images of text has a contrast ratio of at least 4.5:1.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["color-contrast"],
        riskLevel: "high"
    },
    {
        id: "9.1.4.4",
        title: "Resize text",
        description: "Text can be resized without assistive technology up to 200 percent without loss of content or functionality.",
        classification: "WCAG-Inherited",
        layer: 1, // Axe has meta-viewport check
        wcagMapping: ["meta-viewport"],
        riskLevel: "high"
    },
    {
        id: "9.1.4.5",
        title: "Images of Text",
        description: "If the technologies being used can achieve the visual presentation, text is used to convey information rather than images of text.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "low",
        requiredManualCheck: "Verify no crucial info is embedded in images."
    },
    {
        id: "9.1.4.10",
        title: "Reflow",
        description: "Content can be presented without loss of information or functionality, and without requiring scrolling in two dimensions.",
        classification: "Manual-Only",
        layer: 2, // Structural responsive check
        riskLevel: "high",
        requiredManualCheck: "Test at 320px width."
    },
    {
        id: "9.1.4.11",
        title: "Non-text Contrast",
        description: "The visual presentation of UI components and graphical objects has a contrast ratio of at least 3:1.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "high",
        requiredManualCheck: "Check contrast of buttons, inputs, and focus indicators."
    },
    {
        id: "9.1.4.12",
        title: "Text Spacing",
        description: "No loss of content or functionality occurs when changing text spacing properties.",
        classification: "Manual-Only",
        layer: 2,
        riskLevel: "medium",
        requiredManualCheck: "Apply custom CSS to expand line-height/spacing and check for breakage."
    },
    {
        id: "9.1.4.13",
        title: "Content on Hover or Focus",
        description: "Where receiving and then removing pointer hover or keyboard focus triggers additional content to become visible and then hidden.",
        classification: "Manual-Only",
        layer: 3,
        riskLevel: "medium",
        requiredManualCheck: "Verify tooltips/menus are dismissible, hoverable, and persistent."
    },

    // =========================================================================
    // EN Clause 9.2: Operable
    // =========================================================================
    {
        id: "9.2.1.1",
        title: "Keyboard Functionality",
        description: "All functionality of the content is operable through a keyboard interface.",
        classification: "Manual-Only",
        layer: 5,
        wcagMapping: ["keyboard-nav", "accesskeys"],
        riskLevel: "critical",
        requiredManualCheck: "Complete all core user flows using only the keyboard."
    },
    {
        id: "9.2.1.2",
        title: "No Keyboard Trap",
        description: "Keyboard focus shall not be locked or trapped in a user interface element.",
        classification: "Manual-Only",
        layer: 3, // Flow check
        riskLevel: "critical",
        requiredManualCheck: "Verify usage of modals and loops."
    },
    {
        id: "9.2.1.4",
        title: "Character Key Shortcuts",
        description: "If a keyboard shortcut is implemented using only letter, punctuation, number, or symbol characters...",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "low",
        requiredManualCheck: "Ensure single-key shortcuts can be remapped or turned off."
    },
    {
        id: "9.2.2.1",
        title: "Timing Adjustable",
        description: "Users must be able to turn off, adjust, or extend time limits.",
        classification: "WCAG-Extended",
        layer: 3,
        wcagMapping: ["meta-refresh"],
        riskLevel: "high",
        requiredManualCheck: "Trigger session timeouts and verify distinct extension warnings."
    },
    {
        id: "9.2.2.2",
        title: "Pause, Stop, Hide",
        description: "For moving, blinking, scrolling, or auto-updating information.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["blink"],
        riskLevel: "medium"
    },
    {
        id: "9.2.3.1",
        title: "Three Flashes or Below Threshold",
        description: "Web pages do not contain anything that flashes more than three times in any one second period.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "critical", // Seizure risk
        requiredManualCheck: "Review all animations and videos for flash frequency."
    },
    {
        id: "9.2.4.1",
        title: "Bypass Blocks",
        description: "Mechanism is available to bypass blocks of content that are repeated on multiple Web pages.",
        classification: "WCAG-Inherited",
        layer: 2,
        wcagMapping: ["skip-link", "bypass"],
        riskLevel: "medium"
    },
    {
        id: "9.2.4.2",
        title: "Page Titled",
        description: "Web pages have titles that describe topic or purpose.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["document-title", "frame-title"],
        riskLevel: "high"
    },
    {
        id: "9.2.4.3",
        title: "Focus Order",
        description: "If a Web page can be navigated sequentially and the navigation sequences affect meaning or operation, focusable components receive focus in an order that preserves meaning and operability.",
        classification: "Manual-Only",
        layer: 5,
        riskLevel: "critical",
        requiredManualCheck: "Verify tab order matches visual flow."
    },
    {
        id: "9.2.4.4",
        title: "Link Purpose (In Context)",
        description: "The purpose of each link can be determined from the link text alone or from the link text together with its programmatically determined link context.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["link-name", "empty-heading"], // approximates
        riskLevel: "high"
    },
    {
        id: "9.2.4.5",
        title: "Multiple Ways",
        description: "More than one way is available to locate a Web page within a set of Web pages.",
        classification: "Manual-Only",
        layer: 2, // Sitemap/Search exist?
        riskLevel: "medium",
        requiredManualCheck: "Verify search, sitemap, or navigation tree."
    },
    {
        id: "9.2.4.6",
        title: "Headings and Labels",
        description: "Headings and labels describe topic or purpose.",
        classification: "WCAG-Inherited",
        layer: 4, // Semantic
        riskLevel: "medium"
    },
    {
        id: "9.2.4.7",
        title: "Focus Visible",
        description: "Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible.",
        classification: "Non-WCAG",
        layer: 5,
        riskLevel: "critical",
        requiredManualCheck: "Tab through page and verify a robust visual focus indicator exists for every element."
    },
    {
        id: "9.2.5.3",
        title: "Label in Name",
        description: "For user interface components with labels that include text or images of text, the name contains the text that is presented visually.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["label-content-name-mismatch"],
        riskLevel: "high"
    },
    // =========================================================================
    // EN Chapter 9.3: Understandable
    // =========================================================================
    {
        id: "9.3.1.1",
        title: "Language of Page",
        description: "The default human language of each Web page can be programmatically determined.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["html-has-lang", "html-lang-valid"],
        riskLevel: "high"
    },
    {
        id: "9.3.1.2",
        title: "Language of Parts",
        description: "The human language of each passage or phrase in the content can be programmatically determined.",
        classification: "Manual-Only", // Axe doesn't reliably check mixed lang
        layer: 5,
        riskLevel: "low",
        requiredManualCheck: "Check for lang attributes on mixed language content."
    },
    {
        id: "9.3.2.1",
        title: "On Focus",
        description: "When any component receives focus, it does not initiate a change of context.",
        classification: "Manual-Only",
        layer: 2,
        riskLevel: "high",
        requiredManualCheck: "Verify focus does not auto-submit forms or change routes."
    },
    {
        id: "9.3.2.2",
        title: "On Input",
        description: "Changing the setting of any user interface component does not automatically cause a change of context.",
        classification: "Non-WCAG",
        layer: 2,
        riskLevel: "high"
    },
    {
        id: "9.3.2.3",
        title: "Consistent Navigation",
        description: "Navigational mechanisms that are repeated on multiple Web pages occur in the same relative order each time they are repeated.",
        classification: "Manual-Only",
        layer: 4,
        riskLevel: "medium",
        requiredManualCheck: "Verify nav bar consistency across pages."
    },
    {
        id: "9.3.2.4",
        title: "Consistent Identification",
        description: "Components that have the same functionality within a set of Web pages are identified consistently.",
        classification: "Manual-Only",
        layer: 4,
        riskLevel: "medium",
        requiredManualCheck: "Verify icons and buttons for similar functions use consistent naming."
    },
    {
        id: "9.3.3.1",
        title: "Error Identification",
        description: "Input errors must be identified and described to the user in text.",
        classification: "WCAG-Inherited",
        layer: 2,
        wcagMapping: ["aria-required-attr", "aria-valid-attr-value"],
        riskLevel: "high"
    },
    {
        id: "9.3.3.2",
        title: "Labels or Instructions",
        description: "Labels or instructions are provided when content requires user input.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["label", "label-title-only"],
        riskLevel: "high"
    },
    {
        id: "9.3.3.3",
        title: "Error Suggestion",
        description: "Suggestions for error correction must be provided if known.",
        classification: "Non-WCAG",
        layer: 4,
        riskLevel: "medium",
        requiredManualCheck: "Trigger errors and verify helpful suggestions are provided."
    },
    {
        id: "9.3.3.4",
        title: "Error Prevention (Legal, Financial, Data)",
        description: "For Web pages that cause legal commitments or financial transactions, at least one of the following is true: Reversible, Checked, Confirmed.",
        classification: "Manual-Only",
        layer: 3,
        riskLevel: "critical",
        requiredManualCheck: "Verify confirmation steps for critical actions."
    },

    // =========================================================================
    // EN Clause 9.4: Robust
    // =========================================================================
    {
        id: "9.4.1.1",
        title: "Parsing",
        description: "In content implemented using markup languages, elements have complete start and end tags, elements are nested according to their specifications...",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["duplicate-id", "duplicate-id-active", "duplicate-id-aria"], // Axe deprecated parsing check, typically ID checks remain
        riskLevel: "medium"
    },
    {
        id: "9.4.1.2",
        title: "Name, Role, Value",
        description: "For all UI components, the name and role can be programmatically determined.",
        classification: "WCAG-Inherited",
        layer: 1,
        wcagMapping: ["aria-allowed-attr", "aria-roles", "aria-valid-attr", "button-name", "link-name"],
        riskLevel: "critical"
    },
    {
        id: "9.4.1.3",
        title: "Status Messages",
        description: "In content implemented using markup languages, status messages can be programmatically determined through role or properties.",
        classification: "WCAG-Inherited",
        layer: 2,
        wcagMapping: ["aria-valid-attr-value"], // Loose mapping, often manual
        riskLevel: "high",
        requiredManualCheck: "Verify toasts and alerts are announced by screen readers."
    },

    // =========================================================================
    // EN Chapters 10, 11, 12: Extensions
    // =========================================================================
    {
        id: "10.0",
        title: "Downloadable Documents",
        description: "Documents downloaded from the website (PDF, Word) must be accessible.",
        classification: "Process-Based",
        layer: 5,
        riskLevel: "high",
        requiredManualCheck: "Audit a sample of downloadable PDFs/Docs for tags, reading order, and alt text."
    },
    {
        id: "11.7",
        title: "User Preferences",
        description: "Applications shall respect platform settings for color, contrast, font types, and focus.",
        classification: "Non-WCAG",
        layer: 2,
        riskLevel: "medium",
        requiredManualCheck: "Test with High Contrast Mode and large system fonts."
    },
    {
        id: "12.1.1",
        title: "Accessibility Documentation",
        description: "Product documentation shall list and explain accessibility features.",
        classification: "Process-Based",
        layer: 4,
        riskLevel: "high",
        requiredManualCheck: "Verify Accessibility Statement is present, valid, and discoverable."
    },
    {
        id: "12.2.3",
        title: "Effective Communication",
        description: "Support services must accommodate communication needs of PWD.",
        classification: "Process-Based",
        layer: 5,
        riskLevel: "medium",
        requiredManualCheck: "Verify support channels (chat/email) are accessible."
    }
];
