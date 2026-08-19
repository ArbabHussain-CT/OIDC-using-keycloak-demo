/**
 * Automated Verification Suite for Feature 25:
 * Documentation Link and Code Block Validation
 */

import fs from 'fs';
import path from 'path';
import * as authServer from '../packages/auth-server/src/index.js';
import * as authClient from '../packages/auth-client/src/index.js';

const DOCS_DIR = path.resolve(__dirname, '../docs');

const REQUIRED_DOC_FILES = [
  'README.md',
  'frontend-integration-guide.md',
  'backend-integration-guide.md',
  'migration-playbook.md',
];

async function runDocumentationVerification() {
  console.log('================================================================');
  console.log('  Feature 25: Integration Documentation Verification Suite');
  console.log('  Testing Markdown Files, Cross-Links, and Package Exports');
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition: boolean, message: string) {
    totalTests++;
    if (condition) {
      console.log(`  ✓ ${message}`);
      passedTests++;
    } else {
      console.error(`  ✗ FAILED: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  // 1. Check file existence
  console.log('[Test 1: Documentation Files Existence]');
  for (const filename of REQUIRED_DOC_FILES) {
    const filepath = path.join(DOCS_DIR, filename);
    const exists = fs.existsSync(filepath);
    assert(exists, `Documentation file exists: docs/${filename}`);
    if (exists) {
      const stats = fs.statSync(filepath);
      assert(stats.size > 200, `File docs/${filename} has meaningful content (${stats.size} bytes)`);
    }
  }

  // 2. Check cross-links in docs/README.md
  console.log('\n[Test 2: Markdown Cross-Link Integrity]');
  const readmeContent = fs.readFileSync(path.join(DOCS_DIR, 'README.md'), 'utf-8');
  const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+\.md)\)/g;
  let match;
  let linksChecked = 0;

  while ((match = markdownLinkRegex.exec(readmeContent)) !== null) {
    const linkTarget = match[2];
    const resolvedPath = path.resolve(DOCS_DIR, linkTarget);
    assert(fs.existsSync(resolvedPath), `README.md link target exists: ${linkTarget}`);
    linksChecked++;
  }
  assert(linksChecked >= 3, `Verified all ${linksChecked} guide links in README.md`);

  // 3. Check that backend guide references valid @corporate-sso/auth-server exports
  console.log('\n[Test 3: Backend Guide Code Export Alignment]');
  const backendGuideContent = fs.readFileSync(path.join(DOCS_DIR, 'backend-integration-guide.md'), 'utf-8');
  
  const serverExports = ['createTokenVerifier', 'createAuthMiddleware', 'requireRole', 'requireRealmRole', 'requireClientRole'];
  for (const exp of serverExports) {
    assert(exp in authServer, `@corporate-sso/auth-server exports '${exp}' as documented`);
    assert(backendGuideContent.includes(exp), `backend-integration-guide.md references '${exp}'`);
  }

  // 4. Check that frontend guide references valid @corporate-sso/auth-client exports
  console.log('\n[Test 4: Frontend Guide Code Export Alignment]');
  const frontendGuideContent = fs.readFileSync(path.join(DOCS_DIR, 'frontend-integration-guide.md'), 'utf-8');

  const clientExports = ['KeycloakAuthProvider', 'useAuth', 'createKeycloakClient'];
  for (const exp of clientExports) {
    assert(exp in authClient, `@corporate-sso/auth-client exports '${exp}' as documented`);
    assert(frontendGuideContent.includes(exp), `frontend-integration-guide.md references '${exp}'`);
  }

  // 5. Check migration playbook phases
  console.log('\n[Test 5: Migration Playbook Structural Check]');
  const playbookContent = fs.readFileSync(path.join(DOCS_DIR, 'migration-playbook.md'), 'utf-8');
  assert(playbookContent.includes('Phase 1:'), 'Playbook includes Phase 1: Identity & Keycloak Client Provisioning');
  assert(playbookContent.includes('Phase 2:'), 'Playbook includes Phase 2: Backend Dual-Authentication Support');
  assert(playbookContent.includes('Phase 3:'), 'Playbook includes Phase 3: Frontend Provider Swap');
  assert(playbookContent.includes('Phase 4:'), 'Playbook includes Phase 4: Legacy Deprecation');

  // 6. Check .NET and Angular Multi-Framework Guide Sections
  console.log('\n[Test 6: Multi-Framework Documentation (.NET & Angular)]');
  assert(backendGuideContent.includes('Microsoft.AspNetCore.Authentication.JwtBearer'), 'Backend guide includes .NET JwtBearer configuration');
  assert(backendGuideContent.includes('AddJwtBearer'), 'Backend guide includes .NET AddJwtBearer setup');
  assert(backendGuideContent.includes('[Authorize'), 'Backend guide includes .NET [Authorize] annotations');

  assert(frontendGuideContent.includes('keycloak-angular'), 'Frontend guide includes Angular keycloak-angular integration');
  assert(frontendGuideContent.includes('KeycloakBearerInterceptor'), 'Frontend guide includes Angular KeycloakBearerInterceptor');
  assert(frontendGuideContent.includes('KeycloakAuthGuard'), 'Frontend guide includes Angular KeycloakAuthGuard');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Documentation Verification Tests Passed!`);
  console.log('================================================================\n');
}

runDocumentationVerification().catch((err) => {
  console.error('\n❌ Documentation test suite failed:', err);
  process.exit(1);
});
