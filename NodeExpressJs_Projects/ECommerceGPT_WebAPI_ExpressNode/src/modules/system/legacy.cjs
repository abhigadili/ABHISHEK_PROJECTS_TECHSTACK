// A CommonJS module consumed from ESM through createRequire() (ESM <-> CommonJS interoperability demo).
const os = require('node:os');
module.exports = { kind: 'commonjs', describe: () => `CJS module running on ${os.platform()} (${typeof require}, ${typeof module.exports}, __filename=${require('node:path').basename(__filename)})`, add: (a, b) => a + b };
