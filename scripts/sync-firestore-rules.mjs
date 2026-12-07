import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf8');
  const vars = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

const rootDir = process.cwd();
const exampleEnv = parseEnvFile(path.join(rootDir, '.env.example'));
const localEnv = parseEnvFile(path.join(rootDir, '.env'));

const email1 = (
  process.env.VITE_ADMIN_EMAIL_1 ||
  process.env.ADMIN_EMAIL_1 ||
  localEnv.VITE_ADMIN_EMAIL_1 ||
  localEnv.ADMIN_EMAIL_1 ||
  exampleEnv.VITE_ADMIN_EMAIL_1 ||
  ''
)
  .trim()
  .toLowerCase();

const email2 = (
  process.env.VITE_ADMIN_EMAIL_2 ||
  process.env.ADMIN_EMAIL_2 ||
  localEnv.VITE_ADMIN_EMAIL_2 ||
  localEnv.ADMIN_EMAIL_2 ||
  exampleEnv.VITE_ADMIN_EMAIL_2 ||
  ''
)
  .trim()
  .toLowerCase();

const emails = [email1, email2].filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));

if (emails.length === 0) {
  console.error('No valid admin allowlist emails found in environment or .env files.');
  process.exit(1);
}

const rulesPath = path.join(rootDir, 'firestore.rules');
const currentRules = fs.readFileSync(rulesPath, 'utf8');

const startMarker = '// BEGIN_ENV_ADMIN_ALLOWLIST';
const endMarker = '// END_ENV_ADMIN_ALLOWLIST';

const startIdx = currentRules.indexOf(startMarker);
const endIdx = currentRules.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
  console.error('Could not find admin allowlist sync markers in firestore.rules.');
  process.exit(1);
}

const formattedList = emails.map((email) => `          '${email}'`).join(',\n');
const replacement = `${startMarker}\n${formattedList}\n        ${endMarker}`;

const nextRules =
  currentRules.slice(0, startIdx) +
  replacement +
  currentRules.slice(endIdx + endMarker.length);

fs.writeFileSync(rulesPath, nextRules, 'utf8');
console.log(`Synced ${emails.length} allowlisted admin email(s) to firestore.rules.`);
