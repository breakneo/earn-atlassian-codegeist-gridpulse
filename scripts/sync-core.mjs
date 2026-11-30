#!/usr/bin/env node
/**
 * 将 packages/core/src 同步到 apps/forge-app/src/core（支持 --check 校验一致性）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'packages', 'core', 'src');
const targetDirs = [path.join(rootDir, 'apps', 'forge-app', 'src', 'core')];
const checkOnly = process.argv.includes('--check');

const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();
let mismatches = 0;

for (const targetDir of targetDirs) {
  if (!checkOnly) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  for (const file of files) {
    const srcContent = fs.readFileSync(path.join(srcDir, file), 'utf8');
    const dstPath = path.join(targetDir, file);
    const dstContent = fs.existsSync(dstPath) ? fs.readFileSync(dstPath, 'utf8') : null;
    if (checkOnly) {
      if (dstContent !== srcContent) {
        console.error(`[MISMATCH] ${path.relative(rootDir, dstPath)}`);
        mismatches += 1;
      }
    } else if (dstContent !== srcContent) {
      fs.writeFileSync(dstPath, srcContent, 'utf8');
    }
  }
}

if (checkOnly) {
  if (mismatches > 0) {
    console.error(`[FAIL] ${mismatches} core file(s) out of sync. Run: npm run sync:core`);
    process.exit(1);
  }
  console.log(`[OK] Verified ${files.length} core files synced across ${targetDirs.length} app bundle(s).`);
} else {
  console.log(`[OK] Synced ${files.length} core files into ${targetDirs.length} app bundle(s).`);
}
