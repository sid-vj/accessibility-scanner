export interface Section508Clause {
    id: string; // e.g., "501.1"
    title: string;
    description: string;
    wcagMapping?: string[];
    manualCheckGuidance?: string;
}

export const SECTION_508_CLAUSES: Section508Clause[] = [
    // --- Chapter 5: Software ---
    // Note: Section 508 aligns directly with WCAG 2.0 Level AA for Web Software
    {
        id: "501.1",
        title: "Scope - Incorporation of WCAG 2.0",
        description: "Web pages and non-web software shall conform to Level A and Level AA Success Criteria and Conformance Requirements in WCAG 2.0.",
        wcagMapping: ["wcag2a", "wcag2aa"] // General bucket for all WCAG 2.0 A/AA rules
    },
    {
        id: "502.2.1",
        title: "User Control of Accessibility Features",
        description: "Platform software shall provide user control over platform features that are defined in the platform documentation as accessibility features.",
        manualCheckGuidance: "Verify that platform accessibility features (e.g., sticky keys, contrast) work with the application."
    },
    {
        id: "502.2.2",
        title: "No Disruption of Accessibility Features",
        description: "Software shall not disrupt platform features that are defined in the platform documentation as accessibility features.",
        manualCheckGuidance: "Ensure app doesn't override system accessibility settings inappropriately."
    },
    {
        id: "502.3.1",
        title: "Object Information",
        description: "The name, role, value, and applicable states and properties of user interface elements shall be programmatically determinable.",
        wcagMapping: ["aria-allowed-role", "button-name", "label", "link-name"], // Maps to WCAG 4.1.2
        manualCheckGuidance: "Verify accessibility tree for non-standard controls."
    },
    {
        id: "502.3.2",
        title: "Modification of Object Information",
        description: "States and properties that can be set by the user shall be capable of being set programmatically, including through assistive technology.",
        manualCheckGuidance: "Check if custom controls can be toggled via screen reader."
    },
    {
        id: "503.2",
        title: "User Preferences",
        description: "Applications shall permit user preferences from platform settings for color, contrast, font type, font size, and focus cursor.",
        manualCheckGuidance: "Test with High Contrast Mode and Large Text system settings."
    },
    {
        id: "503.4",
        title: "User Controls for Captions and Audio Description",
        description: "Where multimedia content is interactive, user controls shall accommodate the ability to turn on and off captions and audio description.",
        manualCheckGuidance: "Verify media player controls include CC and AD toggles."
    },

    // --- Chapter 6: Support Documentation ---
    {
        id: "602.2",
        title: "Accessibility and Compatibility Features",
        description: "Documentation shall list and explain how to use the accessibility and compatibility features of the ICT.",
        manualCheckGuidance: "Check for an 'Accessibility' section in help docs."
    },
    {
        id: "602.3",
        title: "Electronic Support Documentation",
        description: "Documentation in electronic format, including Web-based self-service support, shall conform to Level A and Level AA Success Criteria and Conformance Requirements in WCAG 2.0.",
        manualCheckGuidance: "Run accessibility scan on the help center/documentation site."
    }
];
