
import type { Page } from 'playwright';
import { TestResult } from '../types';

export async function runAudioVideoChecks(page: Page): Promise<TestResult[]> {
    const results: TestResult[] = [];

    // 9.1.4.2 Audio Control
    results.push(await checkAudioControl(page));

    return results;
}

async function checkAudioControl(page: Page): Promise<TestResult> {
    // Check for <audio> or <video> elements that autoplay
    const autoPlayingMedia = await page.evaluate(() => {
        const mediaElements = Array.from(document.querySelectorAll('audio, video'));
        const issues: string[] = [];

        mediaElements.forEach((el, index) => {
            const tagName = el.tagName.toLowerCase();
            const hasAutoplay = el.hasAttribute('autoplay');
            // Check if it effectively autoplays (paused is false immediately?) 
            // - reliable check is just the attribute for static analysis, 
            //   plus ensuring controls exist.

            if (hasAutoplay) {
                // If it autoplays, it MUST have controls or some mechanism to stop it.
                // We check for 'controls' attribute as a baseline.
                const hasControls = el.hasAttribute('controls');

                // If it's a video, arguably it might be silent (e.g. background video), 
                // but 9.1.4.2 applies if it has audio. We can't easily detect if it has audio track 
                // without playing it, but we can check 'muted' attribute.
                // If muted, it passes 9.1.4.2 (Audio Control) because it doesn't play sound.
                const isMuted = el.hasAttribute('muted') || (el as HTMLMediaElement).muted;

                if (!isMuted && !hasControls) {
                    // It plays sound automatically and has no native controls. 
                    // This is a high-confidence potential failure.
                    issues.push(`${tagName} #${el.id || index} autoplays sound but lacks 'controls' attribute.`);
                }
            }
        });
        return issues;
    });

    if (autoPlayingMedia.length > 0) {
        return {
            id: 'en-9.1.4.2-audio-control',
            name: 'Audio Control (Autoplay)',
            category: 'en301549',
            status: 'fail',
            automationAccuracy: 90,
            details: `Found ${autoPlayingMedia.length} media element(s) that autoplay sound without controls.`,
            evidence: autoPlayingMedia,
            humanVerificationNeeded: true,
            enClause: '9.1.4.2'
        };
    }

    return {
        id: 'en-9.1.4.2-audio-control',
        name: 'Audio Control (Autoplay)',
        category: 'en301549',
        status: 'pass',
        automationAccuracy: 95,
        details: 'No media elements found that autoplay sound without controls.',
        humanVerificationNeeded: false,
        enClause: '9.1.4.2'
    };
}
