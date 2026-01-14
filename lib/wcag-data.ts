export type WCAGLevel = 'A' | 'AA' | 'AAA';
export type WCAGPrinciple = 'Perceivable' | 'Operable' | 'Understandable' | 'Robust';
export type WCAGVersion = '2.0' | '2.1' | '2.2';

export interface WCAGCriterion {
    id: string; // e.g. "1.1.1"
    name: string;
    level: WCAGLevel;
    principle: WCAGPrinciple;
    description: string;
    version: WCAGVersion;
    // Mapping to help automated tools find relevant violations
    relatedRules?: string[];
}

export const WCAG_CRITERIA: WCAGCriterion[] = [
    // --- Principle 1: Perceivable ---
    {
        id: "1.1.1",
        name: "Non-text Content",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose.",
        relatedRules: ["image-alt", "area-alt", "input-image-alt", "object-alt", "role-img-alt", "svg-img-alt"]
    },
    {
        id: "1.2.1",
        name: "Audio-only and Video-only (Prerecorded)",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "For prerecorded audio-only and video-only media, the following are true, except when the audio or video is a media alternative for text and is clearly labeled as such.",
        relatedRules: ["audio-caption", "video-caption"]
    },
    {
        id: "1.2.2",
        name: "Captions (Prerecorded)",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "Captions are provided for all prerecorded audio content in synchronized media.",
        relatedRules: ["video-caption"]
    },
    {
        id: "1.2.3",
        name: "Audio Description or Media Alternative (Prerecorded)",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "An alternative for time-based media or audio description of the prerecorded video content is provided for synchronized media.",
        relatedRules: ["video-description"]
    },
    {
        id: "1.2.4",
        name: "Captions (Live)",
        level: "AA",
        principle: "Perceivable",
        version: "2.0",
        description: "Captions are provided for all live audio content in synchronized media."
    },
    {
        id: "1.2.5",
        name: "Audio Description (Prerecorded)",
        level: "AA",
        principle: "Perceivable",
        version: "2.0",
        description: "Audio description is provided for all prerecorded video content in synchronized media.",
        relatedRules: ["video-description"]
    },
    {
        id: "1.3.1",
        name: "Info and Relationships",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "Information, structure, and relationships conveyed through presentation can be programmatically determined or are available in text.",
        relatedRules: ["aria-allowed-attr", "aria-roles", "definition-list", "dlitem", "label", "list", "listitem", "p-as-heading", "table-duplicate-name", "table-fake-caption", "td-headers-attr", "th-has-data-cells"]
    },
    {
        id: "1.3.2",
        name: "Meaningful Sequence",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined."
    },
    {
        id: "1.3.3",
        name: "Sensory Characteristics",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "Instructions provided for understanding and operating content do not rely solely on sensory characteristics of components such as shape, color, size, visual location, orientation, or sound."
    },
    {
        id: "1.3.4",
        name: "Orientation",
        level: "AA",
        principle: "Perceivable",
        version: "2.1",
        description: "Content does not restrict its view and operation to a single display orientation, such as portrait or landscape, unless a specific display orientation is essential.",
        relatedRules: ["css-orientation-lock", "orientation-lock"]
    },
    {
        id: "1.3.5",
        name: "Identify Input Purpose",
        level: "AA",
        principle: "Perceivable",
        version: "2.1",
        description: "The purpose of each input field collecting information about the user can be programmatically determined when the input field serves a purpose identified in the Input Purposes for User Interface Components section.",
        relatedRules: ["autocomplete-valid"]
    },
    {
        id: "1.4.1",
        name: "Use of Color",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element.",
        relatedRules: ["link-in-text-block"]
    },
    {
        id: "1.4.2",
        name: "Audio Control",
        level: "A",
        principle: "Perceivable",
        version: "2.0",
        description: "If any audio on a Web page plays automatically for more than 3 seconds, either a mechanism is available to pause or stop the audio, or a mechanism is available to control audio volume independently from the overall system volume level."
    },
    {
        id: "1.4.3",
        name: "Contrast (Minimum)",
        level: "AA",
        principle: "Perceivable",
        version: "2.0",
        description: "The visual presentation of text and images of text has a contrast ratio of at least 4.5:1, except for large text.",
        relatedRules: ["color-contrast"]
    },
    {
        id: "1.4.4",
        name: "Resize Text",
        level: "AA",
        principle: "Perceivable",
        version: "2.0",
        description: "Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.",
        relatedRules: ["meta-viewport", "meta-viewport-large", "resize-text-overflow"]
    },
    {
        id: "1.4.5",
        name: "Images of Text",
        level: "AA",
        principle: "Perceivable",
        version: "2.0",
        description: "If the technologies being used can achieve the visual presentation, text is used to convey information rather than images of text."
    },
    {
        id: "1.4.10",
        name: "Reflow",
        level: "AA",
        principle: "Perceivable",
        version: "2.1",
        description: "Content can be presented without loss of information or functionality, and without requiring scrolling in two dimensions.",
        relatedRules: ["scrollable-region-focusable", "reflow-320px"]
    },
    {
        id: "1.4.11",
        name: "Non-text Contrast",
        level: "AA",
        principle: "Perceivable",
        version: "2.1",
        description: "The visual presentation of user interface components and graphical objects has a contrast ratio of at least 3:1 against adjacent color(s)."
    },
    {
        id: "1.4.12",
        name: "Text Spacing",
        level: "AA",
        principle: "Perceivable",
        version: "2.1",
        description: "In content implemented using markup languages that support the following text style properties, no loss of content or functionality occurs by setting standards for line height, letter spacing, etc."
    },
    {
        id: "1.4.13",
        name: "Content on Hover or Focus",
        level: "AA",
        principle: "Perceivable",
        version: "2.1",
        description: "Where receiving and then removing pointer hover or keyboard focus triggers additional content to become visible and then hidden, specific conditions are met."
    },

    // --- Principle 2: Operable ---
    {
        id: "2.1.1",
        name: "Keyboard",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "All functionality of the content is operable through a keyboard interface without requiring specific timings for individual keystrokes.",
        relatedRules: ["keyboard-nav", "accesskeys", "scrollable-region-focusable"]
    },
    {
        id: "2.1.2",
        name: "No Keyboard Trap",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "If keyboard focus can be moved to a component of the page using a keyboard interface, then focus can be moved away from that component using only a keyboard interface.",
        relatedRules: ["keyboard-trap-detection"]
    },
    {
        id: "2.1.4",
        name: "Character Key Shortcuts",
        level: "A",
        principle: "Operable",
        version: "2.1",
        description: "If a keyboard shortcut is implemented in content using only letter, punctuation, number, or symbol characters, then the user can turn it off, remap it, or it is active only on focus."
    },
    {
        id: "2.2.1",
        name: "Timing Adjustable",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "For each time limit that is set by the content, verify that the user can turn off, adjust, or extend the limit.",
        relatedRules: ["meta-refresh"]
    },
    {
        id: "2.2.2",
        name: "Pause, Stop, Hide",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "For moving, blinking, scrolling, or auto-updating information, there is a mechanism for the user to pause, stop, or hide it.",
        relatedRules: ["marquee", "blink"]
    },
    {
        id: "2.3.1",
        name: "Three Flashes or Below Threshold",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "Web pages do not contain anything that flashes more than three times in any one second period, or the flash is below the general flash and red flash thresholds."
    },
    {
        id: "2.4.1",
        name: "Bypass Blocks",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "A mechanism is available to bypass blocks of content that are repeated on multiple Web pages.",
        relatedRules: ["bypass", "skip-link"]
    },
    {
        id: "2.4.2",
        name: "Page Titled",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "Web pages have titles that describe topic or purpose.",
        relatedRules: ["document-title"]
    },
    {
        id: "2.4.3",
        name: "Focus Order",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "If a Web page can be navigated sequentially and the navigation sequences affect meaning or operation, focusable components receive focus in an order that preserves meaning and operability."
    },
    {
        id: "2.4.4",
        name: "Link Purpose (In Context)",
        level: "A",
        principle: "Operable",
        version: "2.0",
        description: "The purpose of each link can be determined from the link text alone or from the link text together with its programmatically determined link context.",
        relatedRules: ["link-name", "ai-link-purpose"]
    },
    {
        id: "2.4.5",
        name: "Multiple Ways",
        level: "AA",
        principle: "Operable",
        version: "2.0",
        description: "More than one way is available to locate a Web page within a set of Web pages except where the Web Page is the result of, or a step in, a process."
    },
    {
        id: "2.4.6",
        name: "Headings and Labels",
        level: "AA",
        principle: "Operable",
        version: "2.0",
        description: "Headings and labels describe topic or purpose.",
        relatedRules: ["ai-heading-descriptive"]
    },
    {
        id: "2.4.7",
        name: "Focus Visible",
        level: "AA",
        principle: "Operable",
        version: "2.0",
        description: "Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible.",
        relatedRules: ["focus-visible-enhanced"]
    },
    {
        id: "2.5.1",
        name: "Pointer Gestures",
        level: "A",
        principle: "Operable",
        version: "2.1",
        description: "All functionality that uses multipoint or path-based gestures for operation can be operated with a single pointer without a path-based gesture, unless a multipoint or path-based gesture is essential."
    },
    {
        id: "2.5.2",
        name: "Pointer Cancellation",
        level: "A",
        principle: "Operable",
        version: "2.1",
        description: "For functionality that can be operated using a single pointer, completion of the function is on the up-event, and a mechanism is available to abort the function before completion or to undo the function after completion."
    },
    {
        id: "2.5.3",
        name: "Label in Name",
        level: "A",
        principle: "Operable",
        version: "2.1",
        description: "For user interface components with labels that include text or images of text, the name contains the text that is presented visually.",
        relatedRules: ["label-content-name-mismatch"]
    },
    {
        id: "2.5.4",
        name: "Motion Actuation",
        level: "A",
        principle: "Operable",
        version: "2.1",
        description: "Functionality that can be operated by device motion or user motion can also be operated by user interface components and responding to the motion can be disabled to prevent accidental actuation."
    },

    // --- Principle 3: Understandable ---
    {
        id: "3.1.1",
        name: "Language of Page",
        level: "A",
        principle: "Understandable",
        version: "2.0",
        description: "The default human language of each Web page can be programmatically determined.",
        relatedRules: ["html-has-lang", "html-lang-valid"]
    },
    {
        id: "3.1.2",
        name: "Language of Parts",
        level: "AA",
        principle: "Understandable",
        version: "2.0",
        description: "The human language of each passage or phrase in the content can be programmatically determined except for proper names, technical terms, words of indeterminate language, and words or phrases that have become part of the vernacular of the immediate surrounding text."
    },
    {
        id: "3.2.1",
        name: "On Focus",
        level: "A",
        principle: "Understandable",
        version: "2.0",
        description: "When any component receives focus, it does not initiate a change of context."
    },
    {
        id: "3.2.2",
        name: "On Input",
        level: "A",
        principle: "Understandable",
        version: "2.0",
        description: "Changing the setting of any user interface component does not automatically cause a change of context unless the user has been advised of the behavior before using the component.",
        relatedRules: ["on-input-change"]
    },
    {
        id: "3.2.3",
        name: "Consistent Navigation",
        level: "AA",
        principle: "Understandable",
        version: "2.0",
        description: "Navigational mechanisms that are repeated on multiple Web pages occur in the same relative order each time they are repeated."
    },
    {
        id: "3.2.4",
        name: "Consistent Identification",
        level: "AA",
        principle: "Understandable",
        version: "2.0",
        description: "Components that have the same functionality within a set of Web pages are identified consistently."
    },
    {
        id: "3.3.1",
        name: "Error Identification",
        level: "A",
        principle: "Understandable",
        version: "2.0",
        description: "If an input error is automatically detected, the item that is in error is identified and the error is described to the user in text.",
        relatedRules: ["aria-required-attr", "aria-valid-attr-value"]
    },
    {
        id: "3.3.2",
        name: "Labels or Instructions",
        level: "A",
        principle: "Understandable",
        version: "2.0",
        description: "Labels or instructions are provided when content requires user input.",
        relatedRules: ["label", "label-title-only", "object-alt"]
    },
    {
        id: "3.3.3",
        name: "Error Suggestion",
        level: "AA",
        principle: "Understandable",
        version: "2.0",
        description: "If an input error is automatically detected and suggestions for correction are known, then the suggestions are provided to the user, unless it would jeopardize the security or purpose of the content.",
        relatedRules: ["ai-error-suggestion"]
    },
    {
        id: "3.3.4",
        name: "Error Prevention (Legal, Financial, Data)",
        level: "AA",
        principle: "Understandable",
        version: "2.0",
        description: "For web pages that cause legal commitments or financial transactions, submissions are reversible, checked, or confirmed."
    },

    // --- Principle 4: Robust ---
    {
        id: "4.1.1",
        name: "Parsing",
        level: "A",
        principle: "Robust",
        version: "2.0",
        description: "In content implemented using markup languages, elements have complete start and end tags, elements are nested according to their specifications, elements do not contain duplicate attributes, and any IDs are unique. (Note: This criterion is now always considered supported.)",
        relatedRules: ["duplicate-id", "duplicate-id-active", "duplicate-id-aria"]
    },
    {
        id: "4.1.2",
        name: "Name, Role, Value",
        level: "A",
        principle: "Robust",
        version: "2.0",
        description: "For all user interface components, the name and role can be programmatically determined; states, properties, and values that can be set by the user can be programmatically set; and notification of changes to these items is available to user agents.",
        relatedRules: ["aria-allowed-role", "aria-hidden-body", "aria-hidden-focus", "aria-input-field-name", "aria-toggle-field-name", "button-name"]
    },
    {
        id: "4.1.3",
        name: "Status Messages",
        level: "AA",
        principle: "Robust",
        version: "2.1",
        description: "In content implemented using markup languages, status messages can be programmatically determined through role or properties such that they can be presented to the user by assistive technologies without receiving focus.",
        relatedRules: ["status-messages-missing"]
    }
];
