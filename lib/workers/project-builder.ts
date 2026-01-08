import * as fs from 'fs';
import * as path from 'path';
import * as child_process from 'child_process';
import { promisify } from 'util';

const exec = promisify(child_process.exec);

export class ProjectBuilder {
    private cwd: string;

    constructor(cwd: string) {
        this.cwd = cwd;
    }

    async build(): Promise<string> {
        console.log(`[BUILDER] Inspecting project at ${this.cwd}`);

        // 1. Install
        await this.installDependencies();

        // 2. Build
        await this.runBuild();

        // 3. Find Output
        return this.findBuildDir();
    }

    private async installDependencies() {
        let installCmd = 'npm install --ignore-scripts'; // Secure default

        if (fs.existsSync(path.join(this.cwd, 'yarn.lock'))) {
            installCmd = 'yarn install --ignore-scripts';
        } else if (fs.existsSync(path.join(this.cwd, 'pnpm-lock.yaml'))) {
            installCmd = 'pnpm install --ignore-scripts';
        }

        console.log(`[BUILDER] Running: ${installCmd}`);
        try {
            await exec(installCmd, {
                cwd: this.cwd,
                maxBuffer: 1024 * 1024 * 50, // 50MB Buffer
                env: { ...process.env, NODE_ENV: 'production', CI: 'true' }
            });
        } catch (e: any) {
            throw new Error(`Install failed: ${e.message}`);
        }
    }

    private async runBuild() {
        const pkgPath = path.join(this.cwd, 'package.json');
        if (!fs.existsSync(pkgPath)) return;

        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        if (!pkg.scripts || !pkg.scripts.build) {
            console.log('[BUILDER] No build script found, skipping.');
            return;
        }

        let buildCmd = 'npm run build';
        if (fs.existsSync(path.join(this.cwd, 'yarn.lock'))) buildCmd = 'yarn build';
        else if (fs.existsSync(path.join(this.cwd, 'pnpm-lock.yaml'))) buildCmd = 'pnpm build';

        console.log(`[BUILDER] Running: ${buildCmd}`);
        try {
            await exec(buildCmd, {
                cwd: this.cwd,
                maxBuffer: 1024 * 1024 * 50,
                env: { ...process.env, NODE_ENV: 'production', CI: 'true' }
            });
        } catch (e: any) {
            console.warn(`[BUILDER] Build warning: ${e.message}`);
        }
    }

    private findBuildDir(): string {
        const candidates = ['dist', 'build', 'out', '.next', 'public'];
        for (const dir of candidates) {
            const fullPath = path.join(this.cwd, dir);
            if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
                return fullPath;
            }
        }
        if (fs.existsSync(path.join(this.cwd, 'index.html'))) return this.cwd;
        throw new Error('Build output directory not found (dist, build, out, .next, public)');
    }
}
