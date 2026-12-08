// Friendly guard: Angular 18 needs Node 18.19+, 20.11+ or 22+.
const [major, minor] = process.versions.node.split('.').map(Number);
const ok = (major === 18 && minor >= 19) || (major === 20 && minor >= 11) || major >= 22;
if (!ok) {
  console.error('\n  ERROR: Node.js ' + process.versions.node + ' is too old for this project.');
  console.error('  Install the current LTS version (20 or 22) from https://nodejs.org ,');
  console.error('  then CLOSE and REOPEN your terminal / VS Code and run the command again.\n');
  process.exit(1);
}
