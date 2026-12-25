const fs = require('fs');
const path = require('path');
const root = path.resolve(process.cwd(), process.argv[2] || 'node_modules');
const found = [];
function walk(directory) {
  let entries;
  try { entries = fs.readdirSync(directory, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) found.push(full);
    if (entry.isDirectory()) walk(full);
  }
}
walk(root);
console.log(found.length);
for (const item of found.slice(0, 80)) console.log(item);
