const fs = require('fs');
const { execSync } = require('child_process');
const pkg = require('./package.json');
const deps = Object.keys(pkg.dependencies || {});
fs.mkdirSync('./offline', { recursive: true });
for (const name of deps) {
  console.log('packing:', name);
  execSync(`npm pack ${name} --pack-destination ./offline`, { stdio: 'inherit' });
}