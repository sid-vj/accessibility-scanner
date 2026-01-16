/**
 * GitHub API utilities for fetching repository content
 * Works in serverless environments without git
 */

interface GitHubFile {
    name: string;
    path: string;
    type: 'file' | 'dir';
    content?: string;
    size: number;
}

interface GitHubTreeItem {
    path: string;
    type: 'blob' | 'tree';
    sha: string;
    size?: number;
}

const SCANNABLE_EXTENSIONS = [
    '.html', '.htm',
    '.jsx', '.tsx',
    '.vue', '.svelte',
    '.astro', '.php',
    '.ejs', '.hbs', '.handlebars',
    '.pug', '.jade'
];

const MAX_FILE_SIZE = 500 * 1024; // 500KB max per file
const MAX_FILES = 200; // Limit files to scan

/**
 * Fetch complete repository tree using GitHub API
 */
export async function fetchRepoTree(
    repoName: string,
    token: string,
    branch: string = 'main'
): Promise<GitHubTreeItem[]> {
    const baseUrl = 'https://api.github.com';
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Accessify-AI-Scanner'
    };

    // First, get the default branch if 'main' doesn't exist
    let actualBranch = branch;
    try {
        const repoRes = await fetch(`${baseUrl}/repos/${repoName}`, { headers });
        if (repoRes.ok) {
            const repoData = await repoRes.json();
            actualBranch = repoData.default_branch || branch;
        }
    } catch (e) {
        console.warn('[GITHUB_API] Could not fetch default branch, using:', branch);
    }

    // Get the tree recursively
    const treeUrl = `${baseUrl}/repos/${repoName}/git/trees/${actualBranch}?recursive=1`;
    const treeRes = await fetch(treeUrl, { headers });

    if (!treeRes.ok) {
        const errorText = await treeRes.text();
        throw new Error(`Failed to fetch repo tree: ${treeRes.status} - ${errorText}`);
    }

    const treeData = await treeRes.json();
    return treeData.tree || [];
}

/**
 * Filter tree to only scannable files
 */
export function filterScannableFiles(tree: GitHubTreeItem[]): GitHubTreeItem[] {
    return tree
        .filter(item => {
            if (item.type !== 'blob') return false;
            if (item.size && item.size > MAX_FILE_SIZE) return false;

            const ext = '.' + item.path.split('.').pop()?.toLowerCase();
            return SCANNABLE_EXTENSIONS.includes(ext);
        })
        .filter(item => {
            // Exclude common non-source directories
            const excludedPaths = ['node_modules/', 'vendor/', '.git/', 'dist/', 'build/', '.next/'];
            return !excludedPaths.some(p => item.path.includes(p));
        })
        .slice(0, MAX_FILES);
}

/**
 * Fetch file content from GitHub
 */
export async function fetchFileContent(
    repoName: string,
    filePath: string,
    token: string
): Promise<string> {
    const url = `https://api.github.com/repos/${repoName}/contents/${filePath}`;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3.raw',
        'User-Agent': 'Accessify-AI-Scanner'
    };

    const res = await fetch(url, { headers });

    if (!res.ok) {
        throw new Error(`Failed to fetch ${filePath}: ${res.status}`);
    }

    return await res.text();
}

/**
 * Fetch multiple files in parallel with rate limiting
 */
export async function fetchMultipleFiles(
    repoName: string,
    filePaths: string[],
    token: string,
    concurrency: number = 5
): Promise<Map<string, string>> {
    const results = new Map<string, string>();

    // Process in batches to avoid rate limits
    for (let i = 0; i < filePaths.length; i += concurrency) {
        const batch = filePaths.slice(i, i + concurrency);
        const promises = batch.map(async (path) => {
            try {
                const content = await fetchFileContent(repoName, path, token);
                return { path, content };
            } catch (e) {
                console.warn(`[GITHUB_API] Failed to fetch ${path}:`, (e as Error).message);
                return { path, content: '' };
            }
        });

        const batchResults = await Promise.all(promises);
        batchResults.forEach(r => {
            if (r.content) results.set(r.path, r.content);
        });

        // Small delay between batches to respect rate limits
        if (i + concurrency < filePaths.length) {
            await new Promise(r => setTimeout(r, 100));
        }
    }

    return results;
}


/**
 * Get the latest commit SHA for the default branch
 */
export async function getLatestCommitHash(
    repoName: string,
    token: string,
    branch: string = 'main'
): Promise<string> {
    const baseUrl = 'https://api.github.com';
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Accessify-AI-Scanner'
    };

    // Use default branch logic similar to tree fetch
    let actualBranch = branch;
    try {
        const repoRes = await fetch(`${baseUrl}/repos/${repoName}`, { headers });
        if (repoRes.ok) {
            const repoData = await repoRes.json();
            actualBranch = repoData.default_branch || branch;
        }
    } catch (e) {
        console.warn('[GITHUB_API] Could not fetch default branch, using:', branch);
    }

    const url = `${baseUrl}/repos/${repoName}/commits/${actualBranch}`;
    const res = await fetch(url, { headers });

    if (!res.ok) {
        throw new Error(`Failed to fetch latest commit: ${res.status}`);
    }

    const data = await res.json();
    return data.sha;
}

/**
 * Get list of changed files between two commits
 */
export async function getChangedFiles(
    repoName: string,
    token: string,
    baseSha: string,
    headSha: string
): Promise<string[]> {
    const baseUrl = 'https://api.github.com';
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Accessify-AI-Scanner'
    };

    const url = `${baseUrl}/repos/${repoName}/compare/${baseSha}...${headSha}`;
    const res = await fetch(url, { headers });

    if (!res.ok) {
        // If 404, history might be rewritten or too far apart. Fallback to full scan.
        throw new Error(`Failed to compare commits: ${res.status}`);
    }

    const data = await res.json();

    // Check if comparison is too large (Github limit is usually 250 files or 300 commits)
    if (data.status === 'diverged' || data.files.length >= 300) {
        throw new Error('Diff too large or diverged, forcing full scan');
    }

    return data.files.map((f: any) => f.filename);
}

/**
 * Main function to fetch all scannable files from a repo
 */
export async function fetchRepoSourceFiles(
    repoName: string,
    token: string
): Promise<Map<string, string>> {
    // ... existing implementation

    console.log(`[GITHUB_API] Fetching tree for ${repoName}...`);

    const tree = await fetchRepoTree(repoName, token);
    const scannableFiles = filterScannableFiles(tree);

    console.log(`[GITHUB_API] Found ${scannableFiles.length} scannable files`);

    if (scannableFiles.length === 0) {
        throw new Error('No scannable HTML/JSX/TSX files found in repository');
    }

    const filePaths = scannableFiles.map(f => f.path);
    return await fetchMultipleFiles(repoName, filePaths, token);
}
