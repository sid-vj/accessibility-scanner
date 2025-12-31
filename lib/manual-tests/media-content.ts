/**
 * Media & Non-Text Content
 */

import type { Page } from 'playwright';
import type { TestResult } from './types';

export async function runMediaTests(page: Page): Promise<TestResult[]> {
    const audios = await page.$$('audio');
    const videos = await page.$$('video');

    if (audios.length === 0 && videos.length === 0) {
        return [{
            id: 'mediaCaptions',
            name: 'Videos have accurate captions',
            category: 'media',
            status: 'pass',
            automationAccuracy: 100,
            details: 'No audio/video content detected.',
            humanVerificationNeeded: false
        }];
    }

    return [{
        id: 'mediaCaptions',
        name: 'Videos have accurate captions',
        category: 'media',
        status: 'partial',
        automationAccuracy: 60,
        details: `Found ${videos.length} videos and ${audios.length} audio files. Check for captions and transcripts manually.`,
        humanVerificationNeeded: true
    }];
}
