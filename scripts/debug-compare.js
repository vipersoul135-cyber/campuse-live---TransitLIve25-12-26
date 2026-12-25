const fs = require('fs');
function normalize(text) {
  return text.replace(/from\s+['"][^'"]+['"]/g, 'from IMPORT').replace(/\r\n/g, '\n').split('\n');
}
const a = normalize(fs.readFileSync('src/components/BusCard.js', 'utf8'));
const b = normalize(fs.readFileSync('src/components/BusCard.jsx', 'utf8'));
for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
  if (a[i] !== b[i]) {
    console.log(i + 1, JSON.stringify(a[i]), JSON.stringify(b[i]));
    break;
  }
}
console.log(a.length, b.length);
