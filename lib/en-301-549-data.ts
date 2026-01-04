export type EnStatus = 'automated' | 'logic' | 'manual';
export type EnRisk = 'low' | 'medium' | 'high' | 'critical';

export interface EnClause {
    id: string; // e.g., "9.1.1.1"
    title: string;
    description: string;
    type: EnStatus;
    wcagMapping?: string[]; // e.g., ["image-alt", "area-alt", "wcag2a:1.1.1"]
    webApplicable: boolean;
    riskLevel?: EnRisk;
    classification?: 'WCAG-Inherited' | 'Manual-Only' | 'Process-Based';
    requiredManualCheck?: string; // Description of what to manually verify if not fully automated
}

// Functional Performance Statements (Clause 5)
export interface EnFunctionalClause {
    id: string;
    title: string;
    description: string;
    impactedBy: string[]; // List of Clause 9 / WCAG IDs that, if failed, affect this functional need
}

export const EN_FUNCTIONAL_PERFORMANCE: EnFunctionalClause[] = [
    {
        id: "5.1",
        title: "Usage without vision",
        description: "Where ICT provides visual modes of operation, some forms of those modes shall not require vision. (Screen reader access)",
        impactedBy: ["9.1.1.1", "9.1.3.1", "9.1.3.2", "9.2.1.1", "9.2.1.2", "9.2.4.4", "9.3.3.1", "9.4.1.2"]
    },
    {
        id: "5.2",
        title: "Usage with limited vision",
        description: "Where ICT provides visual modes of operation, some forms of those modes shall enable users to make better use of their limited vision. (Zoom, Contrast)",
        impactedBy: ["9.1.4.3", "9.1.4.4", "9.1.4.10", "9.1.4.11", "9.1.4.12"]
    },
    {
        id: "5.3",
        title: "Usage without perception of colour",
        description: "Where ICT provides visual modes of operation, some forms of those modes shall not require user perception of colour.",
        impactedBy: ["9.1.4.1"]
    },
    {
        id: "5.4",
        title: "Usage without hearing",
        description: "Where ICT provides auditory modes of operation, some forms of those modes shall not require hearing. (Captions)",
        impactedBy: ["9.1.2.1", "9.1.2.2", "9.1.2.4"]
    },
    {
        id: "5.5",
        title: "Usage with limited hearing",
        description: "Where ICT provides auditory modes of operation, some forms of those modes shall not require enhanced hearing capability.",
        impactedBy: ["9.1.2.1", "9.1.4.2"]
    },
    {
        id: "5.6",
        title: "Usage without vocal capability",
        description: "Where ICT requires vocal input from users, some forms of those modes shall not require vocal input.",
        impactedBy: ["9.2.5.3"] // Voice control labelling issues
    },
    {
        id: "5.7",
        title: "Usage with limited manipulation or strength",
        description: "Where ICT requires manual actions, some forms of those modes shall not require fine motor control or hand strength.",
        impactedBy: ["9.2.1.1", "9.2.4.3", "9.2.4.7", "9.2.5.1", "9.2.5.2"]
    },
    {
        id: "5.8",
        title: "Usage with limited reach",
        description: "Where ICT products are free-standing or installed, the operational elements shall be within reach of all users.",
        impactedBy: [] // Mostly hardware-specific, rarely applies to software logic
    },
    {
        id: "5.9",
        title: "Photosensitive seizure triggers",
        description: "Where ICT displays visual modes of operation, those modes shall not minimize the potential for triggering photosensitive seizures.",
        impactedBy: ["9.2.3.1"]
    },
    {
        id: "5.10",
        title: "Usage with limited cognition",
        description: "The ICT shall provide features that make it simpler and easier to use.",
        impactedBy: ["9.2.2.1", "9.2.4.4", "9.3.2.3", "9.3.2.4", "9.3.3.1", "9.3.3.3"]
    },
    {
        id: "5.11",
        title: "Privacy",
        description: "Where ICT provides features for privacy, those features shall generally be available to all users.",
        impactedBy: ["9.1.3.5"] // Input purpose mapping (autocomplete)
    }
];

export const EN_301_549_CLAUSES: EnClause[] = [
    // --- 9.1 Perceivable ---

    // 9.1.1.1 Non-text Content (WCAG 1.1.1)
    {
        id: "9.1.1.1",
        title: "Non-text Content",
        description: "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose.",
        type: "automated",
        wcagMapping: ["image-alt", "area-alt", "input-image-alt", "object-alt", "role-img-alt", "svg-img-alt"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited"
    },

    // 9.1.2.1 Audio-only and Video-only (Prerecorded) (WCAG 1.2.1)
    {
        id: "9.1.2.1",
        title: "Audio-only and Video-only (Prerecorded)",
        description: "For prerecorded audio-only and video-only media, the following are true, except when the audio or video is a media alternative for text and is clearly labeled as such.",
        type: "manual",
        wcagMapping: ["audio-caption", "video-caption"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify that audio-only content has a transcript and video-only content has a description or track."
    },

    // 9.1.2.2 Captions (Prerecorded) (WCAG 1.2.2)
    {
        id: "9.1.2.2",
        title: "Captions (Prerecorded)",
        description: "Captions are provided for all prerecorded audio content in synchronized media, except when the media is a media alternative for text and is clearly labeled as such.",
        type: "manual",
        wcagMapping: ["video-caption"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify that captions are accurate, synchronized, and identify speakers."
    },

    // 9.1.2.3 Audio Description or Media Alternative (Prerecorded) (WCAG 1.2.3)
    {
        id: "9.1.2.3",
        title: "Audio Description or Media Alternative (Prerecorded)",
        description: "An alternative for time-based media or audio description of the prerecorded video content is provided for synchronized media.",
        type: "manual",
        wcagMapping: ["video-description"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check for audio description track or full text transcript for video content."
    },

    // 9.1.2.4 Captions (Live) (WCAG 1.2.4)
    {
        id: "9.1.2.4",
        title: "Captions (Live)",
        description: "Captions are provided for all live audio content in synchronized media.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify real-time captions for live video streams."
    },

    // 9.1.2.5 Audio Description (Prerecorded) (WCAG 1.2.5)
    {
        id: "9.1.2.5",
        title: "Audio Description (Prerecorded)",
        description: "Audio description is provided for all prerecorded video content in synchronized media.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify audio description tracks exist for videos."
    },

    // 9.1.3.1 Info and Relationships (WCAG 1.3.1)
    {
        id: "9.1.3.1",
        title: "Info and Relationships",
        description: "Information, structure, and relationships conveyed through presentation can be programmatically determined or are available in text.",
        type: "automated",
        wcagMapping: ["aria-allowed-attr", "aria-roles", "definition-list", "dlitem", "label", "list", "listitem", "p-as-heading", "table-duplicate-name", "table-fake-caption", "td-headers-attr", "th-has-data-cells"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited"
    },

    // 9.1.3.2 Meaningful Sequence (WCAG 1.3.2)
    {
        id: "9.1.3.2",
        title: "Meaningful Sequence",
        description: "When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined.",
        type: "manual", // Hard to automate properly
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify that the DOM order matches the visual reading order."
    },

    // 9.1.3.3 Sensory Characteristics (WCAG 1.3.3)
    {
        id: "9.1.3.3",
        title: "Sensory Characteristics",
        description: "Instructions provided for understanding and operating content do not rely solely on sensory characteristics of components such as shape, color, size, visual location, orientation, or sound.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Ensure instructions don't say 'click the round button' or 'see the red box'."
    },

    // 9.1.3.4 Orientation (WCAG 1.3.4 - WCAG 2.1)
    {
        id: "9.1.3.4",
        title: "Orientation",
        description: "Content does not restrict its view and operation to a single display orientation, such as portrait or landscape, unless a specific display orientation is essential.",
        type: "manual", // css-orientation-lock can be checked but generally manual
        wcagMapping: ["css-orientation-lock"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Test in both portrait and landscape modes."
    },

    // 9.1.3.5 Identify Input Purpose (WCAG 1.3.5 - WCAG 2.1)
    {
        id: "9.1.3.5",
        title: "Identify Input Purpose",
        description: "The purpose of each input field collecting information about the user can be programmatically determined when the input field serves a purpose identified in the Input Purposes for User Interface Components section.",
        type: "automated",
        wcagMapping: ["autocomplete-valid"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.1.4.1 Use of Color (WCAG 1.4.1)
    {
        id: "9.1.4.1",
        title: "Use of Color",
        description: "Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element.",
        type: "manual", // 'color-contrast' is different. Use of color is manual.
        wcagMapping: ["link-in-text-block"], // partial automation
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify links and charts don't rely on color alone."
    },

    // 9.1.4.2 Audio Control (WCAG 1.4.2)
    {
        id: "9.1.4.2",
        title: "Audio Control",
        description: "If any audio on a Web page plays automatically for more than 3 seconds, either a mechanism is available to pause or stop the audio, or a mechanism is available to control audio volume independently from the overall system volume level.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check for auto-playing audio and controls."
    },

    // 9.1.4.3 Contrast (Minimum) (WCAG 1.4.3)
    {
        id: "9.1.4.3",
        title: "Contrast (Minimum)",
        description: "The visual presentation of text and images of text has a contrast ratio of at least 4.5:1, except for large text (3:1).",
        type: "automated",
        wcagMapping: ["color-contrast"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited"
    },

    // 9.1.4.4 Resize Text (WCAG 1.4.4)
    {
        id: "9.1.4.4",
        title: "Resize Text",
        description: "Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.",
        type: "manual", // meta-viewport checks possible but zooming is manual visualization
        wcagMapping: ["meta-viewport", "meta-viewport-large"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Zoom to 200% and verify no content overlap or loss."
    },

    // 9.1.4.5 Images of Text (WCAG 1.4.5)
    {
        id: "9.1.4.5",
        title: "Images of Text",
        description: "If the technologies being used can achieve the visual presentation, text is used to convey information rather than images of text.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify text is real text, not embedded in images (except logos)."
    },

    // 9.1.4.10 Reflow (WCAG 1.4.10 - WCAG 2.1)
    {
        id: "9.1.4.10",
        title: "Reflow",
        description: "Content can be presented without loss of information or functionality, and without requiring scrolling in two dimensions.",
        type: "manual",
        wcagMapping: ["scrollable-region-focusable"], // loosely related
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Test at 320px width to ensure no horizontal scrolling."
    },

    // 9.1.4.11 Non-text Contrast (WCAG 1.4.11 - WCAG 2.1)
    {
        id: "9.1.4.11",
        title: "Non-text Contrast",
        description: "The visual presentation of user interface components and graphical objects has a contrast ratio of at least 3:1 against adjacent color(s).",
        type: "manual", // Hard to automate reliably
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check inputs borders and icons for 3:1 contrast."
    },

    // 9.1.4.12 Text Spacing (WCAG 1.4.12 - WCAG 2.1)
    {
        id: "9.1.4.12",
        title: "Text Spacing",
        description: "In content implemented using markup languages that support the following text style properties, no loss of content or functionality occurs by setting standards for line height, letter spacing, etc.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Apply custom CSS for spacing and verify layout."
    },

    // 9.1.4.13 Content on Hover or Focus (WCAG 1.4.13 - WCAG 2.1)
    {
        id: "9.1.4.13",
        title: "Content on Hover or Focus",
        description: "Where receiving and then removing pointer hover or keyboard focus triggers additional content to become visible and then hidden, specific conditions are met (Dismissible, Hoverable, Persistent).",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check tooltips and menus: can you dismiss them escape? Can you hover over them?"
    },

    // --- 9.2 Operable ---

    // 9.2.1.1 Keyboard (WCAG 2.1.1)
    {
        id: "9.2.1.1",
        title: "Keyboard",
        description: "All functionality of the content is operable through a keyboard interface without requiring specific timings for individual keystrokes.",
        type: "manual",
        wcagMapping: ["keyboard-nav", "accesskeys", "scrollable-region-focusable"],
        webApplicable: true,
        riskLevel: "critical",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Perform a full keyboard-only walkthrough of all user flows."
    },

    // 9.2.1.2 No Keyboard Trap (WCAG 2.1.2)
    {
        id: "9.2.1.2",
        title: "No Keyboard Trap",
        description: "If keyboard focus can be moved to a component of the page using a keyboard interface, then focus can be moved away from that component using only a keyboard interface.",
        type: "manual",
        webApplicable: true,
        riskLevel: "critical",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Ensure you don't get stuck in modals or widgets."
    },

    // 9.2.1.4 Character Key Shortcuts (WCAG 2.1.4 - WCAG 2.1)
    {
        id: "9.2.1.4",
        title: "Character Key Shortcuts",
        description: "If a keyboard shortcut is implemented in content using only letter, punctuation, number, or symbol characters, then the user can turn it off, remap it, or it is active only on focus.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check if single-key shortcuts exist (e.g. 'f' to search) and if they can be disabled."
    },

    // 9.2.2.1 Timing Adjustable (WCAG 2.2.1)
    {
        id: "9.2.2.1",
        title: "Timing Adjustable",
        description: "For each time limit that is set by the content, verify that the user can turn off, adjust, or extend the limit.",
        type: "manual",
        wcagMapping: ["meta-refresh"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Wait for session timeouts or carousels and verify controls exist."
    },

    // 9.2.2.2 Pause, Stop, Hide (WCAG 2.2.2)
    {
        id: "9.2.2.2",
        title: "Pause, Stop, Hide",
        description: "For moving, blinking, scrolling, or auto-updating information, there is a mechanism for the user to pause, stop, or hide it.",
        type: "automated",
        wcagMapping: ["marquee", "blink"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.2.3.1 Three Flashes or Below Threshold (WCAG 2.3.1)
    {
        id: "9.2.3.1",
        title: "Three Flashes or Below Threshold",
        description: "Web pages do not contain anything that flashes more than three times in any one second period, or the flash is below the general flash and red flash thresholds.",
        type: "manual", // automated tools exist but limited
        webApplicable: true,
        riskLevel: "critical", // Seizures
        classification: "WCAG-Inherited",
        requiredManualCheck: "Identify any flashing content and verify frequency."
    },

    // 9.2.4.1 Bypass Blocks (WCAG 2.4.1)
    {
        id: "9.2.4.1",
        title: "Bypass Blocks",
        description: "A mechanism is available to bypass blocks of content that are repeated on multiple Web pages.",
        type: "automated",
        wcagMapping: ["bypass", "skip-link"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.2.4.2 Page Titled (WCAG 2.4.2)
    {
        id: "9.2.4.2",
        title: "Page Titled",
        description: "Web pages have titles that describe topic or purpose.",
        type: "automated",
        wcagMapping: ["document-title"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.2.4.3 Focus Order (WCAG 2.4.3)
    {
        id: "9.2.4.3",
        title: "Focus Order",
        description: "If a Web page can be navigated sequentially and the navigation sequences affect meaning or operation, focusable components receive focus in an order that preserves meaning and operability.",
        type: "manual", // hard to automate meaning
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Tab through the page and check if the order makes logical sense."
    },

    // 9.2.4.4 Link Purpose (In Context) (WCAG 2.4.4)
    {
        id: "9.2.4.4",
        title: "Link Purpose (In Context)",
        description: "The purpose of each link can be determined from the link text alone or from the link text together with its programmatically determined link context.",
        type: "automated",
        wcagMapping: ["link-name"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.2.4.5 Multiple Ways (WCAG 2.4.5)
    {
        id: "9.2.4.5",
        title: "Multiple Ways",
        description: "More than one way is available to locate a Web page within a set of Web pages except where the Web Page is the result of, or a step in, a process.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check for sitemap, search, or nav menus."
    },

    // 9.2.4.6 Headings and Labels (WCAG 2.4.6)
    {
        id: "9.2.4.6",
        title: "Headings and Labels",
        description: "Headings and labels describe topic or purpose.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Read headings and labels to ensure they are descriptive."
    },

    // 9.2.4.7 Focus Visible (WCAG 2.4.7)
    {
        id: "9.2.4.7",
        title: "Focus Visible",
        description: "Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible.",
        type: "manual", // automated exists but unreliable
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Tab through elements and ensure a focus ring is visible."
    },

    // 9.2.5.1 Pointer Gestures (WCAG 2.5.1 - WCAG 2.1)
    {
        id: "9.2.5.1",
        title: "Pointer Gestures",
        description: "All functionality that uses multipoint or path-based gestures for operation can be operated with a single pointer without a path-based gesture, unless a multipoint or path-based gesture is essential.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check maps, carousels etc. for simple click alternatives."
    },

    // 9.2.5.2 Pointer Cancellation (WCAG 2.5.2 - WCAG 2.1)
    {
        id: "9.2.5.2",
        title: "Pointer Cancellation",
        description: "For functionality that can be operated using a single pointer, completion of the function is on the up-event, and a mechanism is available to abort the function before completion or to undo the function after completion.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Test buttons: move mouse away before releasing click to cancel action."
    },

    // 9.2.5.3 Label in Name (WCAG 2.5.3 - WCAG 2.1)
    {
        id: "9.2.5.3",
        title: "Label in Name",
        description: "For user interface components with labels that include text or images of text, the name contains the text that is presented visually.",
        type: "automated",
        wcagMapping: ["label-content-name-mismatch"],
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.2.5.4 Motion Actuation (WCAG 2.5.4 - WCAG 2.1)
    {
        id: "9.2.5.4",
        title: "Motion Actuation",
        description: "Functionality that can be operated by device motion or user motion can also be operated by user interface components and responding to the motion can be disabled to prevent accidental actuation.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Shake device tests (if applicable) - ensure alternative exists."
    },

    // --- 9.3 Understandable ---

    // 9.3.1.1 Language of Page (WCAG 3.1.1)
    {
        id: "9.3.1.1",
        title: "Language of Page",
        description: "The default human language of each Web page can be programmatically determined.",
        type: "automated",
        wcagMapping: ["html-has-lang", "html-lang-valid"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited"
    },

    // 9.3.1.2 Language of Parts (WCAG 3.1.2)
    {
        id: "9.3.1.2",
        title: "Language of Parts",
        description: "The human language of each passage or phrase in the content can be programmatically determined except for proper names, technical terms, words of indeterminate language, and words or phrases that have become part of the vernacular of the immediate surrounding text.",
        type: "manual",
        webApplicable: true,
        riskLevel: "low",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Check if foreign words are wrapped in lang tags."
    },

    // 9.3.2.1 On Focus (WCAG 3.2.1)
    {
        id: "9.3.2.1",
        title: "On Focus",
        description: "When any component receives focus, it does not initiate a change of context.",
        type: "manual",
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Tab through all elements and ensure no unexpected page changes or popups occur on focus."
    },

    // 9.3.2.2 On Input (WCAG 3.2.2)
    {
        id: "9.3.2.2",
        title: "On Input",
        description: "Changing the setting of any user interface component does not automatically cause a change of context unless the user has been advised of the behavior before using the component.",
        type: "manual",
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Ensure changing select dropdowns doesn't auto-submit unless expected."
    },

    // 9.3.2.3 Consistent Navigation (WCAG 3.2.3)
    {
        id: "9.3.2.3",
        title: "Consistent Navigation",
        description: "Navigational mechanisms that are repeated on multiple Web pages occur in the same relative order each time they are repeated.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Navigate multiple pages and verify header/nav/footer consistency."
    },

    // 9.3.2.4 Consistent Identification (WCAG 3.2.4)
    {
        id: "9.3.2.4",
        title: "Consistent Identification",
        description: "Components that have the same functionality within a set of Web pages are identified consistently.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify icons and buttons for similar functions (e.g. search, close) are consistent."
    },

    // 9.3.3.1 Error Identification (WCAG 3.3.1)
    {
        id: "9.3.3.1",
        title: "Error Identification",
        description: "If an input error is automatically detected, the item that is in error is identified and the error is described to the user in text.",
        type: "automated",
        wcagMapping: ["aria-required-attr", "aria-valid-attr-value"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited"
    },

    // 9.3.3.2 Labels or Instructions (WCAG 3.3.2)
    {
        id: "9.3.3.2",
        title: "Labels or Instructions",
        description: "Labels or instructions are provided when content requires user input.",
        type: "automated",
        wcagMapping: ["label", "label-title-only", "object-alt"],
        webApplicable: true,
        riskLevel: "high",
        classification: "WCAG-Inherited"
    },

    // 9.3.3.3 Error Suggestion (WCAG 3.3.3)
    {
        id: "9.3.3.3",
        title: "Error Suggestion",
        description: "If an input error is automatically detected and suggestions for correction are known, then the suggestions are provided to the user, unless it would jeopardize the security or purpose of the content.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Trigger form errors and verify that suggestions for correction are provided.",
    },

    // 9.3.3.4 Error Prevention (Legal, Financial, Data) (WCAG 3.3.4)
    {
        id: "9.3.3.4",
        title: "Error Prevention (Legal, Financial, Data)",
        description: "For web pages that cause legal commitments or financial transactions, submissions are reversible, checked, or confirmed.",
        type: "manual",
        webApplicable: true,
        riskLevel: "critical",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Verify critical flows (payments, legal) allow review/reversal."
    },

    // --- 9.4 Robust ---

    // 9.4.1.1 Parsing (WCAG 4.1.1)
    {
        id: "9.4.1.1",
        title: "Parsing",
        description: "In content implemented using markup languages, elements have complete start and end tags, elements are nested according to their specifications, elements do not contain duplicate attributes, and any IDs are unique.",
        type: "automated",
        wcagMapping: ["duplicate-id", "duplicate-id-active", "duplicate-id-aria"], // ID checks still relevant
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited"
    },

    // 9.4.1.2 Name, Role, Value (WCAG 4.1.2)
    {
        id: "9.4.1.2",
        title: "Name, Role, Value",
        description: "For all user interface components (including but not limited to: form elements, links and components generated by scripts), the name and role can be programmatically determined; states, properties, and values that can be set by the user can be programmatically set; and notification of changes to these items is available to user agents, including assistive technologies.",
        type: "automated",
        wcagMapping: ["aria-allowed-role", "aria-hidden-body", "aria-hidden-focus", "aria-input-field-name", "aria-toggle-field-name", "button-name"],
        webApplicable: true,
        riskLevel: "critical",
        classification: "WCAG-Inherited"
    },

    // 9.4.1.3 Status Messages (WCAG 4.1.3 - WCAG 2.1)
    {
        id: "9.4.1.3",
        title: "Status Messages",
        description: "In content implemented using markup languages, status messages can be programmatically determined through role or properties such that they can be presented to the user by assistive technologies without receiving focus.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "WCAG-Inherited",
        requiredManualCheck: "Trigger status updates (e.g. 'search saved') and check for role='status' or aria-live."
    },

    // --- 12 Documentation & Support Services ---
    {
        id: "12.1.1",
        title: "Accessibility and Compatibility Features",
        description: "Product documentation shall list and explain how to use the accessibility and compatibility features of the ICT.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "Manual-Only",
        requiredManualCheck: "Verify standard accessibility documentation (e.g., Accessibility Statement) is present and accurate."
    },
    {
        id: "12.1.2",
        title: "Accessible Documentation",
        description: "Product documentation provided in electronic format shall be accessible.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "Manual-Only",
        requiredManualCheck: "Verify that help pages and documentation meet accessibility standards (WCAG)."
    },
    {
        id: "12.2.3",
        title: "Effective Communication",
        description: "Support services shall accommodate the communication needs of individuals with disabilities either directly or through a referral point.",
        type: "manual",
        webApplicable: true,
        riskLevel: "medium",
        classification: "Process-Based",
        requiredManualCheck: "Verify contact methods include accessible options (email, chat) and not just phone."
    }
];

export function getEnClauseForRule(ruleId: string): string | null {
    // Reverse lookup - find which clause this rule maps to
    const clause = EN_301_549_CLAUSES.find(c => c.wcagMapping?.includes(ruleId));
    return clause ? clause.id : null;
}
