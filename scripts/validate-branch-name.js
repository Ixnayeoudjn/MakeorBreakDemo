const { execSync } = require('child_process');

function getCurrentBranch() {
  try {
    return execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
  } catch (error) {
    console.error('Error getting current branch name:', error.message);
    process.exit(1);
  }
}

const branchName = getCurrentBranch();

// Main allowed branches
const mainBranches = ['local', 'dev', 'staging', 'uat', 'prod', 'main', 'master'];

if (mainBranches.includes(branchName)) {
  process.exit(0);
}

// Prefixes allowed: feature/, bugfix/, integration/, chore/, docs/, refactor/
const allowedPrefixes = ['feature/', 'bugfix/', 'integration/', 'chore/', 'docs/', 'refactor/'];
const hasValidPrefix = allowedPrefixes.some(prefix => branchName.startsWith(prefix));

if (!hasValidPrefix) {
  console.error('\x1b[31m%s\x1b[0m', '❌ Invalid Branch Name!');
  console.error(`Current branch: "${branchName}"\n`);
  console.error('Branch names must start with one of the following prefixes:');
  allowedPrefixes.forEach(prefix => console.error(`  - ${prefix}`));
  console.error('Or be one of the main branches:');
  mainBranches.forEach(branch => console.error(`  - ${branch}`));
  console.error('\nExamples:');
  console.error('  - feature/PROJ-123-implement-login (with Ticket ID)');
  console.error('  - feature/implement-login          (without Ticket ID)');
  console.error('  - bugfix/fix-timer-leak');
  console.error('  - chore/update-dependencies');
  process.exit(1);
}

// Extract description after the prefix
const prefix = allowedPrefixes.find(p => branchName.startsWith(p));
const desc = branchName.slice(prefix.length);

if (!desc || desc.trim() === '') {
  console.error('\x1b[31m%s\x1b[0m', '❌ Invalid Branch Name!');
  console.error(`Current branch: "${branchName}"`);
  console.error(`The branch name must include a description after "${prefix}".\n`);
  process.exit(1);
}

// Validate that it doesn't use vague descriptors
const disallowedDescriptions = ['update', 'changes', 'fix', 'stuff', 'final'];
if (disallowedDescriptions.includes(desc.toLowerCase().trim())) {
  console.error('\x1b[31m%s\x1b[0m', `❌ Invalid Branch Name!`);
  console.error(`Current branch description "${desc}" is too vague.`);
  console.error('Avoid vague names like: update, changes, fix, stuff, final.\n');
  process.exit(1);
}

console.log('\x1b[32m%s\x1b[0m', `✓ Branch name "${branchName}" is valid.`);
process.exit(0);
