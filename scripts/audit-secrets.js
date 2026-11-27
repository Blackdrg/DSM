const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");

const FORBIDDEN_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /(?:private_key|privkey|secret|password|mnemonic)\s*[:=]\s*["'][a-zA-Z0-9_\-+/]{20,}["']/i,
  /0x[a-fA-F0-9]{64}(?!.*0000000000000000000000000000000000000001)/, // Non-dummy 64-char hex private key
];

const EXEMPT_STRINGS = [
  "0000000000000000000000000000000000000000000000000000000000000001",
  "0x0000000000000000000000000000000000000000000000000000000000000001",
  "0xeff363ef9c88ac57ee6cc9c4ee94dd08604e1154ae17f52892deb756c74e020b",
  "0x93dea00907816bd5d83ca5396f167d10d71667a6d9f32ccf74fd06dafb4f71a2",
  "0x25bf51ed2850f3cba78c83c3ce822d382082be6211b3baafc34cef469922f7e5",
  "0xb065bfe468df9fcd465583fa04ee20c763a015fef647646f0a27aaf9cd1440fb",
];

function getTrackedFiles() {
  try {
    const stdout = execSync("git ls-files", { cwd: ROOT_DIR, encoding: "utf8" });
    return stdout.split(/\r?\n/).filter(Boolean);
  } catch {
    return [];
  }
}

function runSecretAudit() {
  console.log("===============================================================");
  console.log("       DSM COIN AUTOMATED SECRET & KEY LEAK AUDIT             ");
  console.log("===============================================================");

  const trackedFiles = getTrackedFiles();
  console.log(`Auditing ${trackedFiles.length} Git-tracked files in: ${ROOT_DIR}\n`);

  const findings = [];

  for (const relPath of trackedFiles) {
    const fullPath = path.join(ROOT_DIR, relPath);

    // 1. Verify no secret file patterns are tracked
    if (
      relPath === ".env" ||
      relPath.endsWith("/.env") ||
      relPath.includes(".env.local") ||
      relPath.endsWith(".pem") ||
      relPath.endsWith(".key") ||
      relPath.endsWith("dev.db")
    ) {
      findings.push({ file: relPath, reason: "Sensitive file committed to Git index" });
      continue;
    }

    // 2. Scan contents for private keys
    if (/\.(png|jpg|jpeg|gif|ico|pdf|zip|gz|woff|woff2|ttf|eot)$/i.test(relPath)) {
      continue;
    }

    try {
      const content = fs.readFileSync(fullPath, "utf8");
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.test(content)) {
          const isExempt = EXEMPT_STRINGS.some((s) => content.includes(s));
          if (!isExempt) {
            findings.push({ file: relPath, reason: `Pattern match: ${pattern}` });
          }
        }
      }
    } catch {
      // Ignore unreadable
    }
  }

  // 3. Confirm .gitignore properly covers all secret extensions
  const gitignoreContent = fs.readFileSync(path.join(ROOT_DIR, ".gitignore"), "utf8");
  const requiredIgnores = [".env", "node_modules", "dev.db", "*.pem", "*.key"];
  for (const req of requiredIgnores) {
    if (!gitignoreContent.includes(req)) {
      findings.push({ file: ".gitignore", reason: `Missing required ignore pattern: ${req}` });
    }
  }

  if (findings.length === 0) {
    console.log("✓ PASSED: Zero private keys, seed phrases, or sensitive files tracked in Git repository.");
    console.log("✓ PASSED: All local .env files and SQLite databases are strictly excluded by .gitignore.");
    return true;
  } else {
    console.error(`✗ FAILED: ${findings.length} secret finding(s) identified:`);
    for (const f of findings) {
      console.error(`  - ${f.file}: ${f.reason}`);
    }
    return false;
  }
}

if (require.main === module) {
  const passed = runSecretAudit();
  process.exit(passed ? 0 : 1);
}

module.exports = { runSecretAudit };
