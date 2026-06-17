const fs = require('fs');

const commitMsgFile = process.argv[2];

if (!commitMsgFile) {
  console.error('Error: No commit message file path provided.');
  process.exit(1);
}

const commitMsg = fs.readFileSync(commitMsgFile, 'utf8').trim();

// Bypass merge/revert commits
if (commitMsg.startsWith('Merge ') || commitMsg.startsWith('Revert ')) {
  process.exit(0);
}

// Regex to match format: type(scope): short description OR type: short description
const commitPattern = /^([a-z]+)(?:\(([^)]+)\))?\s*:\s*(.+)$/;

const match = commitMsg.match(commitPattern);

const allowedTypes = ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'perf', 'style'];
const disallowedDescriptions = ['update', 'changes', 'fix stuff', 'final'];

if (!match) {
  console.error('\x1b[31m%s\x1b[0m', '❌ Invalid Commit Message Format!');
  console.error(`Current message: "${commitMsg}"\n`);
  console.error('Commit messages must follow the format:');
  console.error('  \x1b[36mtype(scope): short description\x1b[0m  OR  \x1b[36mtype: short description\x1b[0m\n');
  console.error('Allowed types:');
  console.error(`  ${allowedTypes.join(', ')}\n`);
  console.error('Examples:');
  console.error('  - feat(auth): add google sign-in');
  console.error('  - fix(timer): resolve memory leak on unmount');
  console.error('  - chore: update dependencies');
  process.exit(1);
}

const [, type, scope, description] = match;

if (!allowedTypes.includes(type)) {
  console.error('\x1b[31m%s\x1b[0m', `❌ Invalid Commit Type: "${type}"`);
  console.error(`Allowed types are: ${allowedTypes.join(', ')}\n`);
  process.exit(1);
}

const cleanDesc = description.trim().toLowerCase();
const isDisallowed = disallowedDescriptions.some(d => cleanDesc === d || cleanDesc.startsWith(d));

if (isDisallowed) {
  console.error('\x1b[31m%s\x1b[0m', `❌ Disallowed Vague Commit Message!`);
  console.error(`The description "${description}" is too vague.`);
  console.error('Avoid messages like: update, changes, fix stuff, final.\n');
  process.exit(1);
}

if (cleanDesc.length < 5) {
  console.error('\x1b[31m%s\x1b[0m', '❌ Commit message description is too short.');
  console.error('Please provide a meaningful explanation of why you are committing this code.\n');
  process.exit(1);
}

console.log('\x1b[32m%s\x1b[0m', '✓ Commit message format is valid.');
process.exit(0);
