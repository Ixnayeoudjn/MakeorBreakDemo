const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Get list of staged files
let stagedFiles = [];
try {
  stagedFiles = execSync('git diff --cached --name-only --diff-filter=ACM')
    .toString()
    .trim()
    .split('\n')
    .filter(Boolean);
} catch (error) {
  console.error('Error getting staged files:', error.message);
  process.exit(1);
}

// 1. File Restrictions Check
const blockedFiles = ['.env', '.env.local', 'secrets.json'];
const blockedExtensions = ['.keystore', '.p12'];

const forbiddenStaged = stagedFiles.filter(file => {
  const baseName = path.basename(file);
  const ext = path.extname(file);
  return blockedFiles.includes(baseName) || blockedExtensions.includes(ext);
});

if (forbiddenStaged.length > 0) {
  console.error('\x1b[31m%s\x1b[0m', '❌ Commit Blocked: Forbidden files detected in commit!');
  forbiddenStaged.forEach(file => {
    console.error(`  - ${file}`);
  });
  console.error('\nDo not commit environments, keystores, or secrets files.');
  process.exit(1);
}

// 2. Debug Logs Check (console.log)
let hasDebugLogs = false;

stagedFiles.forEach(file => {
  // Only scan source JS/TS files, ignore test files
  const ext = path.extname(file);
  const isSourceFile = ['.js', '.jsx', '.ts', '.tsx'].includes(ext);
  const isExcludedFile = file.includes('/tests/') || file.includes('__tests__') || file.includes('.test.') || file.includes('.spec.') || file.startsWith('scripts/');

  if (isSourceFile && !isExcludedFile && fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      // Simple check for console.log that is not commented out
      if (line.includes('console.log') && !line.trim().startsWith('//') && !line.trim().startsWith('/*')) {
        console.error('\x1b[31m%s\x1b[0m', `❌ Debug Log Found: console.log in ${file}:${index + 1}`);
        console.error(`  > ${line.trim()}`);
        hasDebugLogs = true;
      }
    });
  }
});

if (hasDebugLogs) {
  console.error('\nPlease remove all debug logs (console.log) before committing.');
  process.exit(1);
}

// 3. Lint Staged Files Only
const filesToLint = stagedFiles.filter(file => {
  const ext = path.extname(file);
  const isSourceFile = ['.js', '.jsx', '.ts', '.tsx'].includes(ext);
  const isExcludedFile = file.includes('/tests/') || file.includes('__tests__') || file.includes('.test.') || file.includes('.spec.') || file.startsWith('scripts/');
  return isSourceFile && !isExcludedFile && fs.existsSync(file);
});

if (filesToLint.length > 0) {
  console.log('Linting staged files...');
  try {
    const quotedFiles = filesToLint.map(file => `"${file}"`).join(' ');
    execSync(`pnpm exec eslint ${quotedFiles}`, { stdio: 'inherit' });
    console.log('\x1b[32m%s\x1b[0m', '✓ All staged files passed lint checks.');
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', '❌ Lint checks failed on staged files.');
    process.exit(1);
  }
}

console.log('\x1b[32m%s\x1b[0m', '✓ No forbidden files or active debug logs found.');
process.exit(0);
