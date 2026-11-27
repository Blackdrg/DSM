const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_ZIP = path.join(ROOT_DIR, "DSM-Project-Source-Latest.zip");

function packageSource() {
  console.log("===============================================================");
  console.log("       DSM COIN PACKAGING AUDIT-READY SOURCE ARCHIVE           ");
  console.log("===============================================================");

  // 1. Get all git-tracked files
  const stdout = execSync("git ls-files", { cwd: ROOT_DIR, encoding: "utf8" });
  const trackedFiles = stdout.split(/\r?\n/).filter(Boolean);

  console.log(`Audited Git-tracked files to package: ${trackedFiles.length}`);

  // Create temporary staging directory
  const stageDir = path.join(ROOT_DIR, ".stage_audit_pkg");
  if (fs.existsSync(stageDir)) {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
  fs.mkdirSync(stageDir, { recursive: true });

  for (const rel of trackedFiles) {
    const src = path.join(ROOT_DIR, rel);
    const dest = path.join(stageDir, rel);
    const destDir = path.dirname(dest);

    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    fs.copyFileSync(src, dest);
  }

  // Remove previous zip if exists
  if (fs.existsSync(OUTPUT_ZIP)) {
    fs.unlinkSync(OUTPUT_ZIP);
  }

  // Compress using PowerShell Compress-Archive
  console.log(`Compressing clean staged files to: ${OUTPUT_ZIP}...`);
  execSync(
    `powershell -Command "Compress-Archive -Path '${stageDir}\\*' -DestinationPath '${OUTPUT_ZIP}' -Force"`,
    { cwd: ROOT_DIR }
  );

  // Clean staging
  fs.rmSync(stageDir, { recursive: true, force: true });

  const stats = fs.statSync(OUTPUT_ZIP);
  console.log(`✓ Created clean source archive: ${OUTPUT_ZIP}`);
  console.log(`  Size: ${(stats.size / 1024).toFixed(2)} KB`);
  console.log(`  Contains ${trackedFiles.length} source and configuration files.`);
}

if (require.main === module) {
  packageSource();
}

module.exports = { packageSource };
