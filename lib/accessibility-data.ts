export interface AccessibilityIssueDetails {
    userImpact: string;
    affectedDisabilities: string[];
}

export const ACCESSIBILITY_ISSUE_MAP: Record<string, AccessibilityIssueDetails> = {
    // Contrast
    'color-contrast': {
        userImpact: "Users with low vision cannot read text that does not have sufficient contrast against its background.",
        affectedDisabilities: ["Low Vision", "Color Blindness"]
    },
    'link-name': {
        userImpact: "Screen reader users cannot understand the purpose of a link if its text is not descriptive (e.g. 'click here').",
        affectedDisabilities: ["Blindness", "Low Vision", "Cognitive Disabilities"]
    },
    'image-alt': {
        userImpact: "Screen reader users cannot understand the content or function of images that lack alternative text.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'image-redundant-alt': {
        userImpact: "Screen reader users hear the same information twice (e.g., 'Image of red car red car'), causing clutter and confusion.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'button-name': {
        userImpact: "Users relying on screen readers or voice control cannot identify the purpose of a button without an accessible name.",
        affectedDisabilities: ["Blindness", "Motor Disabilities", "Cognitive Disabilities"]
    },
    'label': {
        userImpact: "Screen reader users do not know what input is expected in a form field without a properly associated label.",
        affectedDisabilities: ["Blindness", "Low Vision", "Motor Disabilities"]
    },
    'heading-order': {
        userImpact: "Users navigating by headers get a confusing outline of the page structure if heading levels are skipped.",
        affectedDisabilities: ["Blindness", "Low Vision", "Cognitive Disabilities"]
    },
    'landmark-one-main': {
        userImpact: "Screen reader users cannot easily navigate to the main content area without a defined main landmark.",
        affectedDisabilities: ["Blindness"]
    },
    'region': {
        userImpact: "Users cannot easily navigate between sections of the page if content is not contained within landmarks.",
        affectedDisabilities: ["Blindness"]
    },
    'html-has-lang': {
        userImpact: "Screen readers may pronounce text incorrectly if the page language is not specified.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'list': {
        userImpact: "Screen reader users may not understand the relationship between items if they are not structured as a proper list.",
        affectedDisabilities: ["Blindness"]
    },
    'listitem': {
        userImpact: "Content may be announced confusingly if list items are not contained within a parent list element.",
        affectedDisabilities: ["Blindness"]
    },
    'frame-title': {
        userImpact: "Screen reader users cannot identify the content of a frame without a descriptive title.",
        affectedDisabilities: ["Blindness"]
    },
    'duplicate-id': {
        userImpact: "Assistive technologies may fail to interact correctly with elements that share duplicate IDs.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'duplicate-id-active': {
        userImpact: "Assistive technologies may fail to properly identify or control active elements like buttons/inputs if IDs are not unique.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'aria-allowed-attr': {
        userImpact: "Assistive technologies may behave unpredictably if invalid ARIA attributes are used on an element.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'aria-roles': {
        userImpact: "Users may be confused about how to interact with an element if it has an invalid or misspelled ARIA role.",
        affectedDisabilities: ["Blindness"]
    },
    'aria-hidden-focus': {
        userImpact: "Users interacting with the keyboard might tab to an element that is hidden from screen readers, causing confusion.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'marquee': {
        userImpact: "Moving content that cannot be paused is distracting and can cause severe issues for users with attention deficits.",
        affectedDisabilities: ["Cognitive Disabilities", "Low Vision", "Attention Deficits"]
    },
    'blink': {
        userImpact: "Blinking or flashing content can cause seizures in users with photosensitive epilepsy.",
        affectedDisabilities: ["Epilepsy", "Cognitive Disabilities"]
    },
    'meta-viewport': {
        userImpact: "Users with low vision cannot zoom in to read content if zooming is disabled via meta tags.",
        affectedDisabilities: ["Low Vision"]
    },
    'tabindex': {
        userImpact: "Keyboard users may encounter a confusing navigation order if positive tabindex values are used.",
        affectedDisabilities: ["Motor Disabilities", "Blindness"]
    },
    'video-caption': {
        userImpact: "Deaf or hard of hearing users cannot understand the audio content of a video without captions.",
        affectedDisabilities: ["Deafness", "Hard of Hearing"]
    },
    'bypass': {
        userImpact: "Users who navigate with a keyboard or screen reader need a way to skip repeated header content to reach the main page area efficiently.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'scrollable-region-focusable': {
        userImpact: "Keyboard-only users cannot scroll regions that have overflow content if they cannot tab focus to them.",
        affectedDisabilities: ["Motor Disabilities", "Blindness"]
    },
    'form-field-multiple-labels': {
        userImpact: "Screen readers may announce multiple labels for a single input, causing confusion about what information is required.",
        affectedDisabilities: ["Blindness", "Cognitive Disabilities"]
    },
    'empty-heading': {
        userImpact: "Screen reader users hear 'heading' but no content, which clutters the navigation structure.",
        affectedDisabilities: ["Blindness"]
    },
    'p-as-heading': {
        userImpact: "Users navigating by headings will miss this content as it is not semantically marked as a heading.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'object-alt': {
        userImpact: "Screen reader users cannot understand the purpose of an embedded object if it lacks alternative text.",
        affectedDisabilities: ["Blindness"]
    },
    'role-img-alt': {
        userImpact: "Elements with role='img' must have an alternative text description, otherwise their purpose is hidden from screen reader users.",
        affectedDisabilities: ["Blindness"]
    },
    'target-size': {
        userImpact: "Users with motor impairments may have difficulty activating small touch targets, leading to accidental clicks or inability to use the control.",
        affectedDisabilities: ["Motor Disabilities", "Low Vision"]
    },
    'autocomplete-valid': {
        userImpact: "Browser autofill features may not work correctly, making it harder for users with cognitive or motor disabilities to fill out forms.",
        affectedDisabilities: ["Cognitive Disabilities", "Motor Disabilities"]
    },
    'aria-input-field-name': {
        userImpact: "Assistive technologies cannot identify the purpose of the input field if it lacks an accessible name.",
        affectedDisabilities: ["Blindness"]
    },
    'aria-toggle-field-name': {
        userImpact: "Assistive technologies cannot identify the purpose of the toggle field if it lacks an accessible name.",
        affectedDisabilities: ["Blindness"]
    },
    'presentation-role-conflict': {
        userImpact: "Elements marked as presentational should not have focusable children, as this confuses screen reader users.",
        affectedDisabilities: ["Blindness"]
    },
    'scope-attr-valid': {
        userImpact: "Screen readers may fail to correctly associate header cells with data cells if the scope attribute is invalid.",
        affectedDisabilities: ["Blindness"]
    },
    'table-fake-caption': {
        userImpact: "Using caption-like styling without the semantic caption element prevents screen readers from associating the title with the table.",
        affectedDisabilities: ["Blindness"]
    },
    'td-has-header': {
        userImpact: "Data cells in large tables need to be associated with headers for screen reader users to understand the data context.",
        affectedDisabilities: ["Blindness"]
    },
    'valid-lang': {
        userImpact: "Screen readers may not switch to the correct pronunciation library if the language code is invalid.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'area-alt': {
        userImpact: "Users cannot understand the purpose of image map areas without alternative text.",
        affectedDisabilities: ["Blindness"]
    },
    'html-xml-lang-mismatch': {
        userImpact: "Conflicting language attributes can cause screen readers to use the wrong pronunciation rules.",
        affectedDisabilities: ["Blindness"]
    },
    'aria-required-attr': {
        userImpact: "Assistive technologies effectively break if required ARIA attributes (like aria-expanded for a combobox) are missing.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'aria-required-children': {
        userImpact: "Certain ARIA roles require specific children roles to function (e.g., a list needs listitems), otherwise navigation fails.",
        affectedDisabilities: ["Blindness"]
    },
    'aria-required-parent': {
        userImpact: "Certain ARIA roles must be contained within specific parent roles to be valid (e.g., a listitem must be in a list).",
        affectedDisabilities: ["Blindness"]
    },
    'aria-roledescription': {
        userImpact: "Using aria-roledescription can override standard role announcements, potentially confusing users if not used carefully.",
        affectedDisabilities: ["Blindness"]
    },
    'aria-valid-attr-value': {
        userImpact: "Invalid ARIA attribute values may cause assistive technologies to ignore the attribute entirely.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'aria-valid-attr': {
        userImpact: "Misspelled or non-existent ARIA attributes are ignored by browsers, leaving users without critical information.",
        affectedDisabilities: ["Blindness"]
    },
    'audio-caption': {
        userImpact: "Users who are deaf or hard of hearing cannot understand audio content without captions.",
        affectedDisabilities: ["Deafness", "Hard of Hearing"]
    },
    'css-orientation-lock': {
        userImpact: "Locking orientation prevents users who mount their devices (e.g., on wheelchairs) from using the application.",
        affectedDisabilities: ["Motor Disabilities"]
    },
    'definition-list': {
        userImpact: "Screen readers need proper structure to navigate definition lists; otherwise, items appear as unstructured text.",
        affectedDisabilities: ["Blindness"]
    },
    'dlitem': {
        userImpact: "Definition list items (<dt>, <dd>) must be direct children of a <dl> to be understood as a related group.",
        affectedDisabilities: ["Blindness"]
    },
    'empty-table-header': {
        userImpact: "Empty table headers can make it difficult for screen reader users to understand the column or row they are navigating.",
        affectedDisabilities: ["Blindness"]
    },
    'frame-focusable-content': {
        userImpact: "Keyboard users may get trapped in frames or be unable to interact with content if focus management is broken.",
        affectedDisabilities: ["Motor Disabilities", "Blindness"]
    },
    'html-lang-valid': {
        userImpact: "Invalid language codes prevent translation tools and screen readers from functioning correctly.",
        affectedDisabilities: ["Blindness", "Low Vision"]
    },
    'input-button-name': {
        userImpact: "Input buttons need accessible names so screen reader users know what action they perform.",
        affectedDisabilities: ["Blindness"]
    },
    'input-image-alt': {
        userImpact: "Image buttons need alternative text so screen reader users know the button's function.",
        affectedDisabilities: ["Blindness"]
    },
    'label-content-name-mismatch': {
        userImpact: "Speech input users may fail to activate controls if the visible text doesn't match the accessible name.",
        affectedDisabilities: ["Motor Disabilities", "Blindness"]
    },
    'label-title-only': {
        userImpact: "Using only the title attribute for a label is unreliable as it's not accessible to all assistive technologies.",
        affectedDisabilities: ["Blindness"]
    },
    'layout-table': {
        userImpact: "Using tables for layout can confuse screen reader users who expect tabular data.",
        affectedDisabilities: ["Blindness"]
    },
    'link-in-text-block': {
        userImpact: "Links must comprise distinct text to be distinguishable; otherwise, users may miss them.",
        affectedDisabilities: ["Low Vision", "Cognitive Disabilities"]
    },
    'meta-refresh': {
        userImpact: "A page that refreshes automatically can disorient users and cause loss of focus or data.",
        affectedDisabilities: ["Cognitive Disabilities", "Blindness"]
    },
    'select-name': {
        userImpact: "Select dropdowns need accessible names for screen reader users to understand their purpose.",
        affectedDisabilities: ["Blindness"]
    },
    'server-side-image-map': {
        userImpact: "Server-side image maps are often inaccessible to keyboard users and screen readers.",
        affectedDisabilities: ["Blindness", "Motor Disabilities"]
    },
    'svg-img-alt': {
        userImpact: "SVGs used as images need alternative text or a title to be accessible to screen readers.",
        affectedDisabilities: ["Blindness"]
    },
    'td-headers-attr': {
        userImpact: "Cells using the headers attribute must refer to other cells in the same table.",
        affectedDisabilities: ["Blindness"]
    },
    'th-has-data-cells': {
        userImpact: "Table headers must act as headers for data cells; otherwise, the table structure is invalid.",
        affectedDisabilities: ["Blindness"]
    }
};

export function getIssueDetails(ruleId: string): AccessibilityIssueDetails {
    // Return specific details if found
    if (ACCESSIBILITY_ISSUE_MAP[ruleId]) {
        return ACCESSIBILITY_ISSUE_MAP[ruleId];
    }

    // Fallback based on keywords in ruleId
    if (ruleId.includes('aria')) {
        return {
            userImpact: "Issues with ARIA attributes can cause assistive technologies to misunderstand or ignore interactive elements.",
            affectedDisabilities: ["Blindness", "Assistive Technology Users"]
        };
    }
    if (ruleId.includes('contrast') || ruleId.includes('color')) {
        return {
            userImpact: "Insufficient color contrast makes content difficult or impossible to read for users with visual impairments.",
            affectedDisabilities: ["Low Vision", "Color Blindness"]
        };
    }
    if (ruleId.includes('keyboard') || ruleId.includes('tab') || ruleId.includes('focus')) {
        return {
            userImpact: "Keyboard navigation issues prevent users who cannot use a mouse from operating the interface.",
            affectedDisabilities: ["Motor Disabilities", "Blindness"]
        };
    }

    // Generic fallback to prevent blank UI
    return {
        userImpact: "This compliance violation creates a barrier for users relying on assistive technologies, potentially affecting navigation or understanding.",
        affectedDisabilities: ["Assistive Technology Users", "General Accessibility"]
    };
}
