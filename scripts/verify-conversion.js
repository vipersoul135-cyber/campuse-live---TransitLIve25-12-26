const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const backups = path.join(root, 'originals-backup', '2026-12-20');
const pairs = [[path.join(backups, 'App.js'), path.join(root, 'App.jsx')], [path.join(backups, 'index.js'), path.join(root, 'index.jsx')]];

function walk(directory, output = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.git', 'dist', 'dist-web', 'scripts', 'backend', 'core', 'data', 'originals-backup'].includes(entry.name)) walk(fullPath, output);
    } else if (fullPath.endsWith('.js') && !fullPath.endsWith('.backup')) {
      output.push(fullPath);
    }
  }
  return output;
}

for (const source of walk(path.join(backups, 'src'))) {
  pairs.push([source, path.join(root, path.relative(backups, source).replace(/\.js$/, '.jsx'))]);
}

function localImports(text) {
  const imports = [];
  for (const match of text.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    const segments = path.posix.normalize(match[1].replace(/\.jsx$/, '')).split('/');
    const name = segments.pop();
    const target = name === 'NativeBusMap' ? 'NativeBusMap' : `${name}.jsx`;
    imports.push(`${segments.join('/')}/${target}`);
  }
  return imports;
}

function normalized(text) {
  return text.replace(/^\uFEFF/, '').replace(/from\s+['"][^'"]+['"]/g, 'from IMPORT').replace(/\r\n/g, '\n');
}

let differences = 0;
for (const [source, target] of pairs) {
  if (!fs.existsSync(target)) {
    console.log(`MISSING ${path.relative(root, target)}`);
    differences += 1;
    continue;
  }
  const sameBody = normalized(fs.readFileSync(source, 'utf8')) === normalized(fs.readFileSync(target, 'utf8'));
  const sourceImports = localImports(fs.readFileSync(source, 'utf8'));
  const targetImports = localImports(fs.readFileSync(target, 'utf8'));
  const sameImports = JSON.stringify(sourceImports) === JSON.stringify(targetImports);
  const same = sameBody && sameImports;
  console.log(`${same ? 'MATCH' : 'DIFF '} ${path.relative(root, target)} body=${sameBody} imports=${sameImports}`);
  if (!same) differences += 1;
}
console.log(`pairs ${pairs.length}, differences ${differences}`);
process.exit(differences ? 1 : 0);
