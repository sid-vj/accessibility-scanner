export function generateScanId(userId: string, projectName: string): string {
    // Extract userId (assuming Clerk ID or similar, take last 4 chars if long, or just use it)
    // Requirement: {userId}-{projectName}-{date(ddmm)}-{unique2digits}

    // Clean project name: lowercase, slugified
    const cleanProjectName = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    // Date: ddmm
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const dateStr = `${day}${month}`;

    // Random 2 digits: 10-99
    const randomDigits = Math.floor(Math.random() * 90) + 10;

    // UserId: Use the full ID or a segment? The requirement says "Extract userId".
    // Let's use the full ID but maybe truncate if it's huge. Clerk IDs are usually `user_...`.
    // Let's just use it as is, or maybe the last segment if it's too long.
    // Requirement format: {userId}-{projectName}-{date(ddmm)}-{unique2digits}

    return `${userId}-${cleanProjectName}-${dateStr}-${randomDigits}`;
}
