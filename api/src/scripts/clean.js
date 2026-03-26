const fs = require('fs');
const path = require('path');

/**
 * CareLoom API Maintenance Script
 * Cleans up temporary test files and logs.
 */

const TARGET_PATTERNS = [
  /^test_all\..*$/,
  /^full_test_result\..*$/,
  /^test_endpoints\..*$/,
  /^.*\.log$/,
  /^.*\.tmp$/,
  /^.*\.json$/ // This will delete result JSONs but we'll exclude critical ones
];

const EXCLUDE_FILES = ['.env', 'package.json', 'package-lock.json', '.gitignore', 'api_documentation.md', 'openapi.yaml'];
const TARGET_DIRS = ['.', './logs'];

function cleanTempFiles(dryRun = false) {
  console.log(`🚀 Starting Cleanup (${dryRun ? 'DRY RUN' : 'LIVE'})...`);
  
  let totalFilesRemoved = 0;
  let totalSpaceCleared = 0;

  TARGET_DIRS.forEach(dir => {
    const dirPath = path.resolve(process.cwd(), dir);
    if (!fs.existsSync(dirPath)) return;

    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const isDir = fs.lstatSync(filePath).isDirectory();

      if (isDir) return; // Skip directories

      // Safety Check
      if (EXCLUDE_FILES.includes(file)) return;

      // Pattern Match
      const matches = TARGET_PATTERNS.some(pattern => pattern.test(file));

      if (matches) {
        const stats = fs.statSync(filePath);
        totalFilesRemoved++;
        totalSpaceCleared += stats.size;

        if (dryRun) {
          console.log(`[DRY RUN] Would remove: ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
        } else {
          try {
            fs.unlinkSync(filePath);
            console.log(`✅ Removed: ${file}`);
          } catch (err) {
            console.error(`❌ Error removing ${file}:`, err.message);
          }
        }
      }
    });
  });

  const spaceMB = (totalSpaceCleared / (1024 * 1024)).toFixed(2);
  console.log('\n--- Cleanup Summary ---');
  console.log(`Total files ${dryRun ? 'identified' : 'removed'}: ${totalFilesRemoved}`);
  console.log(`Space ${dryRun ? 'to be cleared' : 'cleared'}: ${spaceMB} MB`);
  console.log('-----------------------\n');
}

// Check for --dry-run flag
const isDryRun = process.argv.includes('--dry-run');
cleanTempFiles(isDryRun);
