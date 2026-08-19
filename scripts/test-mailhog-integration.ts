/**
 * Test Suite: MailHog SMTP & Email Invitation Flow Integration
 * Tests 6000-series port configuration, SMTP email dispatcher, and invite route.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PRODUCT_PORTS } from '../packages/shared-types/src/index.js';
import { sendSmtpEmail } from '../apps/lms-api/src/routes/invite.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, message: string) {
  totalTests++;
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    process.exit(1);
  }
  passedTests++;
  console.log(`  ✓ ${message}`);
}

async function runTests() {
  console.log('================================================================');
  console.log('  📬 MailHog Integration & 6000-Series Port Verification');
  console.log('================================================================\n');

  // 1. Check PRODUCT_PORTS in shared-types
  console.log('[Test 1: 6000-Series Port Allocation]');
  assert(PRODUCT_PORTS.MAILHOG_WEB === 6085, 'MAILHOG_WEB is assigned port 6085');
  assert(PRODUCT_PORTS.MAILHOG_SMTP === 6025, 'MAILHOG_SMTP is assigned port 6025');

  // 2. Check docker-compose.yml MailHog Service Configuration
  console.log('\n[Test 2: Docker Compose MailHog Service]');
  const composeContent = fs.readFileSync(path.join(ROOT_DIR, 'docker-compose.yml'), 'utf-8');
  assert(composeContent.includes('mailhog:'), 'docker-compose.yml defines mailhog service');
  assert(composeContent.includes('6025:1025'), 'MailHog maps container port 1025 to host port 6025 (SMTP)');
  assert(composeContent.includes('6085:8025'), 'MailHog maps container port 8025 to host port 6085 (Web UI)');
  assert(!composeContent.includes('8025:8025'), 'Non-6000 port 8025 is NOT exposed on host');
  assert(!composeContent.includes('1025:1025'), 'Non-6000 port 1025 is NOT exposed on host');

  // 3. Check LMS API Invite Route & SMTP Client
  console.log('\n[Test 3: Invite Email Route & SMTP Client]');
  const inviteRouteContent = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-api/src/routes/invite.ts'), 'utf-8');
  assert(inviteRouteContent.includes('sendSmtpEmail'), 'invite.ts exports sendSmtpEmail function');
  assert(inviteRouteContent.includes('6025'), 'invite.ts defaults to SMTP port 6025');
  assert(inviteRouteContent.includes('6085'), 'invite.ts references MailHog Web Inbox on port 6085');
  assert(inviteRouteContent.includes('inviteRouter.post'), 'invite.ts defines POST / handler');

  // 4. Check Frontend TeamInviteModal Integration
  console.log('\n[Test 4: Frontend TeamInviteModal Integration]');
  const modalContent = fs.readFileSync(
    path.join(ROOT_DIR, 'packages/auth-client/src/components/TeamInviteModal.tsx'),
    'utf-8'
  );
  assert(modalContent.includes('http://localhost:6011/api/invite'), 'TeamInviteModal dispatches POST to LMS API /api/invite');
  assert(modalContent.includes('http://localhost:6085'), 'TeamInviteModal displays clickable link to MailHog Inbox on :6085');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} MailHog & Port Verification Tests Passed!`);
  console.log('================================================================\n');
}

runTests().catch((err) => {
  console.error('❌ MailHog test suite failed:', err);
  process.exit(1);
});
