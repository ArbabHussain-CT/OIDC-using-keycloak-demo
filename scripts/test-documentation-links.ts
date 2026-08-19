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
  'e2e-demo-guide.md',
  'architecture/enterprise-sso-architecture.md',
  'architecture/security-and-trust-model.md',
  'pitch/executive-pitch-deck.md',
  'pitch/live-demo-script.md',
  'keycloak-explained-like-im-5.md',
  'keycloak-admin-and-multi-tenancy-guide.md',
  'enterprise-customer-setup-and-onboarding.md',
  'zoho-odoo-multi-product-ecosystem-guide.md',
  'b2b-b2c-zoho-odoo-platform-architecture.md',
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

  // 7. Check Enterprise Architecture & Sequence Diagrams
  console.log('\n[Test 7: Enterprise Architecture & Mermaid Diagrams]');
  const archContent = fs.readFileSync(path.join(DOCS_DIR, 'architecture/enterprise-sso-architecture.md'), 'utf-8');
  const sequenceDiagramMatches = archContent.match(/```mermaid[\s\S]*?sequenceDiagram/g) || [];
  assert(sequenceDiagramMatches.length === 5, `Architecture doc contains all 5 required Mermaid sequence diagrams (found ${sequenceDiagramMatches.length})`);
  assert(archContent.includes('PKCE code_verifier & code_challenge (S256)'), 'Sequence diagram 1 includes PKCE S256 verifier/challenge flow');
  assert(archContent.includes('check-sso'), 'Sequence diagram 2 includes silent check-sso flow');
  assert(archContent.includes('Stateless JWKS'), 'Sequence diagram 3 includes stateless JWKS signature validation');
  assert(archContent.includes('Single Logout'), 'Sequence diagram 4 includes Single Logout (SLO) flow');
  assert(archContent.includes('refresh_token'), 'Sequence diagram 5 includes token renewal flow');

  // 8. Check Security, Claims & Trust Model
  console.log('\n[Test 8: Security & Cryptographic Trust Model]');
  const securityContent = fs.readFileSync(path.join(DOCS_DIR, 'architecture/security-and-trust-model.md'), 'utf-8');
  assert(securityContent.includes('RS256'), 'Security model specifies RS256 asymmetric cryptographic signature verification');
  assert(securityContent.includes('realm_access.roles'), 'Security model documents realm_access.roles claim');
  assert(securityContent.includes('resource_access[client].roles'), 'Security model documents client-scoped roles');
  assert(securityContent.includes('PKCE (S256)'), 'Threat model covers PKCE authorization code interception mitigation');
  assert(securityContent.includes('Cross-Site Request Forgery (CSRF)'), 'Threat model covers CSRF elimination via Bearer headers');

  // 9. Check Executive Pitch Deck & Live Demo Script
  console.log('\n[Test 9: Executive Pitch Collateral & Live Demo Script]');
  const pitchContent = fs.readFileSync(path.join(DOCS_DIR, 'pitch/executive-pitch-deck.md'), 'utf-8');
  assert(pitchContent.includes('85%+'), 'Pitch whitepaper documents 85%+ ticket reduction metric');
  assert(pitchContent.includes('0 DB queries'), 'Pitch whitepaper documents 0 DB queries stateless API auth');
  assert(pitchContent.includes('SOC 2'), 'Pitch whitepaper documents SOC 2 & ISO compliance alignment');

  const demoScriptContent = fs.readFileSync(path.join(DOCS_DIR, 'pitch/live-demo-script.md'), 'utf-8');
  assert(demoScriptContent.includes('5-Minute Executive Live Demonstration Script'), 'Live demo script header exists');
  assert(demoScriptContent.includes('alice'), 'Live demo script references Alice test scenario');
  assert(demoScriptContent.includes('bob'), 'Live demo script references Bob RBAC scenario');

  // 10. Check ELI5 Guide
  console.log("\n[Test 10: Keycloak Explained Like I'm 5 Guide]");
  const eli5Content = fs.readFileSync(path.join(DOCS_DIR, 'keycloak-explained-like-im-5.md'), 'utf-8');
  assert(eli5Content.includes('Wristband'), 'ELI5 guide contains theme park wristband analogy');
  assert(eli5Content.includes('Rollercoaster'), 'ELI5 guide references LMS rollercoaster');
  assert(eli5Content.toLowerCase().includes('digital signature'), 'ELI5 guide explains digital signature');

  // 11. Check Admin & Multi-Tenancy Guide
  console.log('\n[Test 11: Keycloak Administration & Multi-Tenancy Guide]');
  const adminContent = fs.readFileSync(path.join(DOCS_DIR, 'keycloak-admin-and-multi-tenancy-guide.md'), 'utf-8');
  assert(adminContent.includes('Keycloak Admin Console'), 'Admin guide covers Admin Console UI');
  assert(adminContent.includes('Realm-per-Tenant'), 'Admin guide documents Strategy A: Realm-per-Tenant');
  assert(adminContent.includes('Organizations'), 'Admin guide documents Strategy B: Group/Org multi-tenancy');
  assert(adminContent.includes('PKCE'), 'Admin guide covers PKCE client configuration');

  // 12. Check Customer Setup & Onboarding Guide
  console.log('\n[Test 12: Enterprise Customer Setup & Onboarding Guide]');
  const setupContent = fs.readFileSync(path.join(DOCS_DIR, 'enterprise-customer-setup-and-onboarding.md'), 'utf-8');
  assert(setupContent.includes('5-Day Fast-Track'), 'Customer setup guide includes 5-day roadmap');
  assert(setupContent.includes('Microsoft Entra ID'), 'Customer setup guide covers Microsoft Entra ID federation');
  assert(setupContent.includes('CNAME'), 'Customer setup guide covers DNS subdomains');

  // 13. Check Zoho & Odoo Multi-Product Guide
  console.log('\n[Test 13: Zoho & Odoo Multi-Product Ecosystem Guide]');
  const zohoContent = fs.readFileSync(path.join(DOCS_DIR, 'zoho-odoo-multi-product-ecosystem-guide.md'), 'utf-8');
  assert(zohoContent.includes('Zoho'), 'Zoho guide covers Zoho multi-app ecosystem');
  assert(zohoContent.includes('Odoo'), 'Zoho guide covers Odoo OAuth/OIDC integration');
  assert(zohoContent.includes('auth_oauth'), 'Zoho guide references Odoo auth_oauth module');

  // 14. Check B2B & B2C Platform Architecture Guide
  console.log('\n[Test 14: B2B & B2C Multi-Product SaaS Platform Guide]');
  const b2bContent = fs.readFileSync(path.join(DOCS_DIR, 'b2b-b2c-zoho-odoo-platform-architecture.md'), 'utf-8');
  assert(b2bContent.includes('B2B'), 'B2B/B2C guide covers B2B enterprise workflows');
  assert(b2bContent.includes('B2C'), 'B2B/B2C guide covers B2C personal workspaces');
  assert(b2bContent.includes('Row-Level Security'), 'B2B/B2C guide covers multi-tenant database RLS');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Documentation Verification Tests Passed!`);
  console.log('================================================================\n');
}

runDocumentationVerification().catch((err) => {
  console.error('\n❌ Documentation test suite failed:', err);
  process.exit(1);
});
