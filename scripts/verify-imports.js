const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const sourceExtensions = ['.jsx', '.js', '.tsx', '.ts'];
const files = [];

function walk(directory, output = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'dist-web', 'dist-web-jsx', 'backend', '.expo', '.kilo', 'originals-backup'].includes(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath, output);
    else if (/\.(jsx|js)$/.test(fullPath) && !fullPath.endsWith('.backup')) output.push(fullPath);
  }
  return output;
}

walk(root, files);

function canResolve(base) {
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return true;
  for (const extension of sourceExtensions) {
    if (fs.existsSync(base + extension)) return true;
  }
  const withoutExplicitExtension = base.replace(/\.(jsx|js|tsx|ts)$/, '');
  for (const platform of ['.native', '.web', '']) {
    for (const extension of sourceExtensions) {
      if (fs.existsSync(withoutExplicitExtension + platform + extension)) return true;
    }
  }
  return false;
}

let failed = 0;
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    const specifier = match[1];
    const base = path.resolve(path.dirname(file), specifier);
    if (!canResolve(base)) {
      failed += 1;
      console.log(`MISSING ${path.relative(root, file)} -> ${specifier}`);
    }
  }
}
console.log(`checked ${files.length} files, missing imports ${failed}`);
process.exit(failed ? 1 : 0);
