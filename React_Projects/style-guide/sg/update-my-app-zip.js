// update-my-app-zip.js
import fs from "fs";
import path from "path";
import AdmZip from "adm-zip";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const zipPath = path.join(__dirname, "public/assets/my-app.zip");
const tempDir = path.join(__dirname, "tmp-my-app");
const packageName = "@lm-org/rds"; // Change to your package name

// Get new version from CLI args
const newVersion = process.argv[2];
if (!newVersion) {
    console.error("❌ Please provide the new version. Example: node update-my-app-zip.js 1.2.3");
    process.exit(1);
}

// 1. Unzip to temp directory
console.log("📦 Unzipping...");
if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
fs.mkdirSync(tempDir);

const zip = new AdmZip(zipPath);
zip.extractAllTo(tempDir, true);

// 2. Find where package.json actually is
let pkgPath;
const extractedItems = fs.readdirSync(tempDir);
for (const item of extractedItems) {
    const candidate = path.join(tempDir, item, "package.json");
    if (fs.existsSync(candidate)) {
        pkgPath = candidate;
        break;
    }
}

if (!pkgPath) {
    console.error("❌ Could not find package.json in the extracted zip.");
    process.exit(1);
}

// 3. Read and update package.json
console.log("✏️ Updating package.json...");
const pkgData = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

if (!pkgData.dependencies || !pkgData.dependencies[packageName]) {
    console.error(`❌ Package "${packageName}" not found in dependencies.`);
    process.exit(1);
}

pkgData.dependencies[packageName] = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkgData, null, 2));

// 4. Re-zip the folder
console.log("🗜️ Re-zipping...");
const newZip = new AdmZip();
newZip.addLocalFolder(tempDir);
newZip.writeZip(zipPath);

// 5. Clean up temp folder
console.log("🧹 Cleaning up...");
fs.rmSync(tempDir, { recursive: true, force: true });

console.log(`✅ Updated ${packageName} to version ${newVersion} inside my-app.zip`);
