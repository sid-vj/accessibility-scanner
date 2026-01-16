
import { auditSemantics } from '../lib/semantic-auditor';

// Mock content with a suspicious image and a clean one
const mockContent = {
    images: [
        { src: 'img1.jpg', alt: 'img_123.jpg', html: '<img src="img1.jpg" alt="img_123.jpg" />' }, // Suspicious
        { src: 'img2.jpg', alt: 'A cute dog running', html: '<img src="img2.jpg" alt="A cute dog running" />' } // Clean
    ],
    links: [],
    texts: [],
    logic: [],
    interactives: [],
    title: 'Test Page'
};

async function testTieredAi() {
    console.log('Testing Tiered AI Pipeline...');
    try {
        // We expect this to fail if no API key, but we want to verify the LOGIC path (imports, function calls)
        // If it throws "GoogleGenerativeAI Error", that means the code IS running and trying to hit the API.
        // If it throws "getGeminiFlash is not defined", that's a code error.
        await auditSemantics(mockContent as any, 'test-file.tsx');
        console.log('Tiered AI Pipeline executed successfully (API connection dependent).');
    } catch (error: any) {
        console.log('Tiered AI Pipeline attempted execution.');
        console.log('Error (Expected if no API Key):', error.message);

        if (error.message.includes('API_KEY')) {
            console.log('PASS: Code reached API client, meaning imports and logic are linked.');
        }
    }
}

testTieredAi();
